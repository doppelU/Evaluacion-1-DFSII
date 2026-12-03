package cl.duoc.circuito.service;

import cl.duoc.circuito.dto.AuthDtos.*;
import cl.duoc.circuito.dto.UsuarioDtos.UsuarioResponse;
import cl.duoc.circuito.entity.Rol;
import cl.duoc.circuito.entity.Usuario;
import cl.duoc.circuito.exception.ApiException;
import cl.duoc.circuito.repository.UsuarioRepository;
import cl.duoc.circuito.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    /** Hash de relleno: si el correo no existe igual se compara un hash, así el tiempo de respuesta no revela qué correos existen. */
    private final String hashRelleno;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwt) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwt = jwt;
        this.hashRelleno = encoder.encode("relleno-para-tiempo-constante");
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        var usuario = usuarios.findByEmailIgnoreCase(req.email().trim());
        String hash = usuario.map(Usuario::getPassword).orElse(hashRelleno);
        boolean ok = encoder.matches(req.password(), hash);
        if (usuario.isEmpty() || !ok) {
            // Mensaje genérico: no revela si el correo existe
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos.");
        }
        return respuesta(usuario.get());
    }

    @Transactional
    public AuthResponse registrar(RegistroRequest req) {
        String email = req.email().trim().toLowerCase();
        if (usuarios.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflicto("Ya existe una cuenta con ese correo.");
        }
        Usuario u = new Usuario();
        u.setNombre(req.nombre().trim());
        u.setEmail(email);
        u.setTelefono(req.telefono().trim());
        u.setPassword(encoder.encode(req.password()));
        u.setRol(Rol.CLIENTE); // el registro público SIEMPRE crea clientes
        return respuesta(usuarios.save(u));
    }

    @Transactional(readOnly = true)
    public UsuarioResponse me(Long id) {
        return UsuarioResponse.de(buscar(id));
    }

    @Transactional
    public UsuarioResponse actualizarPerfil(Long id, PerfilRequest req) {
        Usuario u = buscar(id);
        u.setNombre(req.nombre().trim());
        u.setTelefono(limpiar(req.telefono()));
        u.setDireccion(limpiar(req.direccion()));
        u.setComuna(limpiar(req.comuna()));
        u.setCiudad(limpiar(req.ciudad()));
        return UsuarioResponse.de(u);
    }

    /** Renovación: con un token aún válido se emite uno nuevo con la expiración extendida. */
    @Transactional(readOnly = true)
    public AuthResponse refrescar(Long id) {
        return respuesta(buscar(id));
    }

    private AuthResponse respuesta(Usuario u) {
        var token = jwt.generar(u);
        return new AuthResponse(token.token(), token.expiraEn().toString(), UsuarioResponse.de(u));
    }

    private Usuario buscar(Long id) {
        return usuarios.findById(id).orElseThrow(() -> ApiException.noEncontrado("Usuario"));
    }

    static String limpiar(String v) {
        return v == null || v.isBlank() ? null : v.trim();
    }
}
