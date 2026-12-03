package cl.duoc.circuito.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.tags.Tag;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Swagger / OpenAPI. Define el esquema JWT (botón "Authorize").
 * Por defecto todos los endpoints piden token; los públicos lo anulan con @SecurityRequirements.
 */
@Configuration
public class OpenApiConfig {

    public static final String BEARER = "bearerAuth";

    @Bean
    public OpenAPI circuitoOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("CIRCUITO API")
                        .version("1.0.0")
                        .description("""
                                API REST de la tienda de tecnología CIRCUITO: autenticación JWT, usuarios, \
                                productos, categorías y pedidos.

                                **Cómo probar endpoints protegidos**
                                1. Ejecuta `POST /api/auth/login` (el ejemplo trae el admin de prueba).
                                2. Copia el `token` de la respuesta.
                                3. Presiona **Authorize** 🔒 y pega solo el token (sin la palabra `Bearer`).
                                """))
                .tags(List.of(
                        new Tag().name("Auth").description("Login, registro, perfil y renovación del token"),
                        new Tag().name("Productos").description("Lectura pública, escritura solo ADMIN"),
                        new Tag().name("Categorías").description("Lectura pública, escritura solo ADMIN"),
                        new Tag().name("Pedidos").description("Compras: crear (público), mis pedidos (sesión), gestión (ADMIN)"),
                        new Tag().name("Usuarios").description("Mantenedor de usuarios (solo ADMIN)")))
                .addSecurityItem(new SecurityRequirement().addList(BEARER))
                .components(new Components().addSecuritySchemes(BEARER, new SecurityScheme()
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")
                        .description("Pega el token obtenido en /api/auth/login (sin 'Bearer ')")));
    }
}
