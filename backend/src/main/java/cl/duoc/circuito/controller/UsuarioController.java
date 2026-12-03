package cl.duoc.circuito.controller;

import cl.duoc.circuito.dto.UsuarioDtos.UsuarioRequest;
import cl.duoc.circuito.dto.UsuarioDtos.UsuarioResponse;
import cl.duoc.circuito.security.AuthUser;
import cl.duoc.circuito.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@Tag(name = "Usuarios")
public class UsuarioController {

    private final UsuarioService service;

    public UsuarioController(UsuarioService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Listar usuarios (ADMIN)")
    public List<UsuarioResponse> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener usuario (ADMIN)")
    public UsuarioResponse obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Crear usuario (ADMIN)", description = "Permite elegir rol admin o cliente.")
    public UsuarioResponse crear(@Valid @RequestBody UsuarioRequest req) {
        return service.crear(req);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar usuario (ADMIN)", description = "Password vacía = se mantiene. No se puede quitar el último admin.")
    public UsuarioResponse actualizar(@PathVariable Long id, @Valid @RequestBody UsuarioRequest req,
                                      @AuthenticationPrincipal AuthUser yo) {
        return service.actualizar(id, req, yo.id());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Eliminar usuario (ADMIN)", description = "No puedes eliminarte a ti mismo ni al último admin.")
    public void eliminar(@PathVariable Long id, @AuthenticationPrincipal AuthUser yo) {
        service.eliminar(id, yo.id());
    }
}
