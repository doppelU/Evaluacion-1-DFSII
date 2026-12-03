package cl.duoc.circuito;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Pruebas de punta a punta de la API contra una BD H2 en memoria (con los datos del DataSeeder). */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class ApiIntegracionTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private String token(String email, String pass) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + pass + "\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + json.readTree(body).get("token").asText();
    }

    @Test
    void catalogoEsPublico() throws Exception {
        mvc.perform(get("/api/productos")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(8))
                .andExpect(jsonPath("$[0].categoriaId").exists());
        mvc.perform(get("/api/categorias")).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(6));
        mvc.perform(get("/api/productos/999")).andExpect(status().isNotFound());
    }

    @Test
    void loginCorrectoDevuelveTokenSinPassword() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ADMIN@circuito.cl\",\"password\":\"admin123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.usuario.rol").value("admin"))
                .andExpect(jsonPath("$.usuario.password").doesNotExist());
    }

    @Test
    void loginIncorrectoDa401() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@circuito.cl\",\"password\":\"mala\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Correo o contraseña incorrectos."));
    }

    @Test
    void registroCreaClienteYRechazaCorreoRepetido() throws Exception {
        String req = "{\"nombre\":\"Juana Pérez\",\"email\":\"juana@correo.cl\",\"telefono\":\"+56 9 1234 5678\",\"password\":\"clave123\"}";
        mvc.perform(post("/api/auth/registro").contentType(MediaType.APPLICATION_JSON).content(req))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.usuario.rol").value("cliente"));
        mvc.perform(post("/api/auth/registro").contentType(MediaType.APPLICATION_JSON).content(req))
                .andExpect(status().isConflict());
    }

    @Test
    void validacionDevuelve400ConMensajes() throws Exception {
        mvc.perform(post("/api/auth/registro").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"J\",\"email\":\"no-es-correo\",\"telefono\":\"1\",\"password\":\"1\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.email").exists());
    }

    @Test
    void rutasProtegidasExigenTokenYRol() throws Exception {
        mvc.perform(get("/api/usuarios")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/usuarios").header("Authorization", "Bearer token-falso")).andExpect(status().isUnauthorized());

        String cliente = token("cliente@circuito.cl", "cliente123");
        mvc.perform(get("/api/usuarios").header("Authorization", cliente)).andExpect(status().isForbidden());
        mvc.perform(delete("/api/productos/1").header("Authorization", cliente)).andExpect(status().isForbidden());
        mvc.perform(get("/api/auth/me").header("Authorization", cliente))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").value("cliente@circuito.cl"));

        String admin = token("admin@circuito.cl", "admin123");
        mvc.perform(get("/api/usuarios").header("Authorization", admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].password").doesNotExist());
    }

    @Test
    void refreshEntregaNuevoToken() throws Exception {
        String cliente = token("cliente@circuito.cl", "cliente123");
        mvc.perform(post("/api/auth/refresh").header("Authorization", cliente))
                .andExpect(status().isOk()).andExpect(jsonPath("$.token").isNotEmpty());
        mvc.perform(post("/api/auth/refresh")).andExpect(status().isUnauthorized());
    }

    @Test
    void crudDeProductosComoAdmin() throws Exception {
        String admin = token("admin@circuito.cl", "admin123");
        String nuevo = "{\"nombre\":\"Parlante Eco\",\"descripcion\":\"Parlante bluetooth resistente al agua.\",\"precio\":19990,\"descuento\":0,\"stock\":3,\"categoriaId\":3,\"imagen\":\"\"}";
        String body = mvc.perform(post("/api/productos").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON).content(nuevo))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long id = json.readTree(body).get("id").asLong();

        mvc.perform(put("/api/productos/" + id).header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                        .content(nuevo.replace("19990", "17990")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.precio").value(17990));

        mvc.perform(delete("/api/productos/" + id).header("Authorization", admin)).andExpect(status().isNoContent());
        mvc.perform(get("/api/productos/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void noSeEliminaCategoriaConProductos() throws Exception {
        String admin = token("admin@circuito.cl", "admin123");
        mvc.perform(delete("/api/categorias/1").header("Authorization", admin)).andExpect(status().isConflict());
    }

    @Test
    void compraCalculaTotalesEnServidorYDescuentaStock() throws Exception {
        String cliente = token("cliente@circuito.cl", "cliente123");
        // Producto 1: 54990 con 15% => 46742 c/u. 2 unidades = 93484 (< 100000 => envío estándar 3990)
        String pedido = """
                {"cliente":{"nombre":"Cliente Demo","email":"cliente@circuito.cl","telefono":"+56 9 2222 2222"},
                 "envio":{"tipo":"estandar","direccion":"Los Alerces 456","comuna":"Ñuñoa","ciudad":"Santiago"},
                 "pago":{"metodo":"tarjeta","ultimos4":"4242"},
                 "items":[{"productoId":1,"cantidad":2}]}""";
        String body = mvc.perform(post("/api/pedidos").header("Authorization", cliente).contentType(MediaType.APPLICATION_JSON).content(pedido))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        JsonNode creado = json.readTree(body);
        assertThat(creado.get("subtotal").asInt()).isEqualTo(93484);
        assertThat(creado.get("envio").get("costo").asInt()).isEqualTo(3990);
        assertThat(creado.get("total").asInt()).isEqualTo(97474);
        assertThat(creado.get("usuarioId").isNull()).isFalse();

        mvc.perform(get("/api/productos/1")).andExpect(jsonPath("$.stock").value(12));
        mvc.perform(get("/api/pedidos/mios").header("Authorization", cliente)).andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void compraSinStockDa409YNoDescuenta() throws Exception {
        String pedido = """
                {"cliente":{"nombre":"Invitado","email":"inv@correo.cl","telefono":"+56 9 3333 3333"},
                 "envio":{"tipo":"retiro"},
                 "pago":{"metodo":"transferencia"},
                 "items":[{"productoId":8,"cantidad":50}]}""";
        mvc.perform(post("/api/pedidos").contentType(MediaType.APPLICATION_JSON).content(pedido))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("Stock insuficiente")));
        mvc.perform(get("/api/productos/8")).andExpect(jsonPath("$.stock").value(5));
    }

    @Test
    void cancelarPedidoDevuelveStock() throws Exception {
        String admin = token("admin@circuito.cl", "admin123");
        String pedido = """
                {"cliente":{"nombre":"Invitado","email":"inv@correo.cl","telefono":"+56 9 3333 3333"},
                 "envio":{"tipo":"retiro"},"pago":{"metodo":"transferencia"},
                 "items":[{"productoId":8,"cantidad":2}]}""";
        String body = mvc.perform(post("/api/pedidos").contentType(MediaType.APPLICATION_JSON).content(pedido))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long id = json.readTree(body).get("id").asLong();
        mvc.perform(get("/api/productos/8")).andExpect(jsonPath("$.stock").value(3));

        mvc.perform(patch("/api/pedidos/" + id + "/estado").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"estado\":\"cancelado\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.estado").value("cancelado"));
        mvc.perform(get("/api/productos/8")).andExpect(jsonPath("$.stock").value(5));
    }

    @Test
    void adminNoPuedeEliminarseASiMismo() throws Exception {
        String admin = token("admin@circuito.cl", "admin123");
        mvc.perform(delete("/api/usuarios/1").header("Authorization", admin)).andExpect(status().isConflict());
    }

    @Test
    void swaggerDisponible() throws Exception {
        mvc.perform(get("/v3/api-docs")).andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("CIRCUITO API"));
    }
}
