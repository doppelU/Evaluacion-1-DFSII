package cl.duoc.circuito.service;

import cl.duoc.circuito.dto.UsuarioDtos.UsuarioRequest;
import cl.duoc.circuito.dto.UsuarioDtos.UsuarioResponse;
import cl.duoc.circuito.entity.Rol;
import cl.duoc.circuito.entity.Usuario;
import cl.duoc.circuito.exception.ApiException;
import cl.duoc.circuito.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static cl.duoc.circuito.service.AuthService.limpiar;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;

    public UsuarioService(UsuarioRepository usuarios, PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.encoder = encoder;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarios.findAll().stream().map(UsuarioResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtener(Long id) {
        return UsuarioResponse.de(buscar(id));
    }

    @Transactional
    public UsuarioResponse crear(UsuarioRequest req) {
        String email = req.email().trim().toLowerCase();
        if (usuarios.existsByEmailIgnoreCase(email)) throw ApiException.conflicto("Ya existe un usuario con ese correo.");
        if (req.password() == null || req.password().length() < 4) {
            throw ApiException.invalido("La contraseña debe tener al menos 4 caracteres.");
        }
        Usuario u = new Usuario();
        aplicar(u, req, email);
        u.setPassword(encoder.encode(req.password()));
        return UsuarioResponse.de(usuarios.save(u));
    }

    @Transactional
    public UsuarioResponse actualizar(Long id, UsuarioRequest req, Long idActual) {
        Usuario u = buscar(id);
        String email = req.email().trim().toLowerCase();
        if (usuarios.existsByEmailIgnoreCaseAndIdNot(email, id)) throw ApiException.conflicto("Ya existe un usuario con ese correo.");

        Rol nuevoRol = Rol.desdeJson(req.rol());
        if (u.getRol() == Rol.ADMIN && nuevoRol != Rol.ADMIN) {
            if (id.equals(idActual)) throw ApiException.conflicto("No puedes quitarte el rol de administrador a ti mismo.");
            if (usuarios.countByRol(Rol.ADMIN) <= 1) throw ApiException.conflicto("Debe quedar al menos un administrador.");
        }
        aplicar(u, req, email);
        // Contraseña vacía = se mantiene la actual
        if (req.password() != null && !req.password().isBlank()) {
            if (req.password().length() < 4) throw ApiException.invalido("La contraseña debe tener al menos 4 caracteres.");
            u.setPassword(encoder.encode(req.password()));
        }
        return UsuarioResponse.de(u);
    }

    @Transactional
    public void eliminar(Long id, Long idActual) {
        Usuario u = buscar(id);
        if (id.equals(idActual)) throw ApiException.conflicto("No puedes eliminar tu propia cuenta.");
        if (u.getRol() == Rol.ADMIN && usuarios.countByRol(Rol.ADMIN) <= 1) {
            throw ApiException.conflicto("Debe quedar al menos un administrador.");
        }
        usuarios.delete(u);
    }

    private void aplicar(Usuario u, UsuarioRequest req, String email) {
        u.setNombre(req.nombre().trim());
        u.setEmail(email);
        u.setRol(Rol.desdeJson(req.rol()));
        // Datos de contacto: si no vienen (null) se mantienen los actuales
        if (req.telefono() != null) u.setTelefono(limpiar(req.telefono()));
        if (req.direccion() != null) u.setDireccion(limpiar(req.direccion()));
        if (req.comuna() != null) u.setComuna(limpiar(req.comuna()));
        if (req.ciudad() != null) u.setCiudad(limpiar(req.ciudad()));
    }

    private Usuario buscar(Long id) {
        return usuarios.findById(id).orElseThrow(() -> ApiException.noEncontrado("Usuario"));
    }
}
