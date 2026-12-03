package cl.duoc.circuito.config;

import cl.duoc.circuito.entity.Categoria;
import cl.duoc.circuito.entity.Producto;
import cl.duoc.circuito.entity.Rol;
import cl.duoc.circuito.entity.Usuario;
import cl.duoc.circuito.repository.CategoriaRepository;
import cl.duoc.circuito.repository.ProductoRepository;
import cl.duoc.circuito.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/** Carga los datos iniciales (los mismos de db.seed.json) solo si la BD está vacía. */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final String IMG = "https://images.pexels.com/photos/%s/pexels-photo-%s.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop";

    private final UsuarioRepository usuarios;
    private final CategoriaRepository categorias;
    private final ProductoRepository productos;
    private final PasswordEncoder encoder;

    @Value("${app.seed.admin-email}") private String adminEmail;
    @Value("${app.seed.admin-password}") private String adminPassword;
    @Value("${app.seed.user-email}") private String userEmail;
    @Value("${app.seed.user-password}") private String userPassword;

    public DataSeeder(UsuarioRepository usuarios, CategoriaRepository categorias, ProductoRepository productos, PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.categorias = categorias;
        this.productos = productos;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (usuarios.count() == 0) {
            usuarios.save(usuario("Administrador", adminEmail, adminPassword, Rol.ADMIN, "+56 9 1111 1111", "Av. Providencia 1234", "Providencia"));
            usuarios.save(usuario("Cliente Demo", userEmail, userPassword, Rol.CLIENTE, "+56 9 2222 2222", "Los Alerces 456", "Ñuñoa"));
            log.info("Usuarios de prueba creados: {} (admin) y {} (cliente)", adminEmail, userEmail);
        }
        if (categorias.count() == 0) {
            List<Categoria> cs = new ArrayList<>();
            cs.add(categoria("Periféricos", "Teclados, mouse y webcams para tu escritorio.", "7915211"));
            cs.add(categoria("Pantallas", "Monitores de alta tasa de refresco y color preciso.", "7031697"));
            cs.add(categoria("Audio", "Audífonos y parlantes para trabajar o jugar.", "7772547"));
            cs.add(categoria("Componentes", "Almacenamiento, memoria y piezas para tu PC.", "2942361"));
            cs.add(categoria("Accesorios", "Hubs, cables y todo lo que completa el setup.", "4195404"));
            cs.add(categoria("Mobiliario", "Sillas y escritorios pensados para largas jornadas.", "8546651"));
            categorias.saveAll(cs);

            productos.saveAll(List.of(
                    producto("Teclado mecánico Aurora TKL", "Switches lineales, retroiluminación RGB por tecla, layout TKL. Construcción en aluminio, cable USB-C desmontable y memoria interna para tres perfiles.", 54990, 15, 14, cs.get(0), "7915211"),
                    producto("Mouse Vortex Wireless", "Sensor óptico 16000 DPI, 60 hrs de batería, agarre ergonómico. Conexión 2.4 GHz y Bluetooth con cambio rápido entre dispositivos.", 32990, 0, 22, cs.get(0), "17821147"),
                    producto("Monitor Nébula 27\" 165Hz", "Panel IPS QHD, 165Hz, 1ms, ideal para diseño y gaming. Cobertura sRGB 99%, soporte regulable en altura y entradas HDMI 2.1 y DisplayPort.", 219990, 10, 7, cs.get(1), "7031697"),
                    producto("Audífonos Pulse ANC", "Cancelación activa de ruido, 30 hrs de autonomía, drivers 40mm. Micrófono con reducción de ruido y carga rápida USB-C.", 69990, 20, 18, cs.get(2), "7772547"),
                    producto("SSD NVMe Rapida 1TB", "Lectura hasta 7000 MB/s, disipador incluido, PCIe Gen4. Compatible con PS5 y notebooks con ranura M.2 2280.", 74990, 0, 30, cs.get(3), "2942361"),
                    producto("Webcam Cristal 4K", "Grabación 4K30, enfoque automático, micrófono dual. Tapa de privacidad física y montaje universal para monitor o trípode.", 45990, 0, 11, cs.get(0), "7172701"),
                    producto("Hub USB-C Nexo 8-en-1", "HDMI 4K, lector SD, 3x USB 3.0, PD 100W passthrough. Carcasa de aluminio que disipa el calor y cable integrado de 15 cm.", 27990, 25, 25, cs.get(4), "4195404"),
                    producto("Silla ergonómica Vertice", "Soporte lumbar ajustable, reclinable 135°, malla transpirable. Apoyabrazos 4D y base de nylon reforzado, soporta hasta 120 kg.", 159990, 0, 5, cs.get(5), "8546651")));
            log.info("Catálogo inicial cargado: {} categorías y {} productos", categorias.count(), productos.count());
        }
    }

    private Usuario usuario(String nombre, String email, String pass, Rol rol, String tel, String dir, String comuna) {
        Usuario u = new Usuario();
        u.setNombre(nombre);
        u.setEmail(email.toLowerCase());
        u.setPassword(encoder.encode(pass));
        u.setRol(rol);
        u.setTelefono(tel);
        u.setDireccion(dir);
        u.setComuna(comuna);
        u.setCiudad("Santiago");
        return u;
    }

    private static Categoria categoria(String nombre, String desc, String foto) {
        Categoria c = new Categoria();
        c.setNombre(nombre);
        c.setDescripcion(desc);
        c.setImagen(IMG.formatted(foto, foto));
        return c;
    }

    private static Producto producto(String nombre, String desc, int precio, int descuento, int stock, Categoria cat, String foto) {
        Producto p = new Producto();
        p.setNombre(nombre);
        p.setDescripcion(desc);
        p.setPrecio(precio);
        p.setDescuento(descuento);
        p.setStock(stock);
        p.setCategoria(cat);
        p.setImagen(IMG.formatted(foto, foto));
        return p;
    }
}
