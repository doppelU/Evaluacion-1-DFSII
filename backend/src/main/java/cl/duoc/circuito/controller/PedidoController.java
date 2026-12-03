package cl.duoc.circuito.controller;

import cl.duoc.circuito.dto.PedidoDtos.EstadoRequest;
import cl.duoc.circuito.dto.PedidoDtos.PedidoRequest;
import cl.duoc.circuito.dto.PedidoDtos.PedidoResponse;
import cl.duoc.circuito.security.AuthUser;
import cl.duoc.circuito.security.SesionActual;
import cl.duoc.circuito.service.PedidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
@Tag(name = "Pedidos")
public class PedidoController {

    private final PedidoService service;

    public PedidoController(PedidoService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @SecurityRequirements
    @Operation(summary = "Confirmar compra",
            description = "Público (compra como invitado). Si viene token, el pedido queda asociado al usuario. "
                    + "El servidor calcula precios, envío y total, y descuenta stock en una transacción. 409 si no hay stock.")
    public PedidoResponse crear(@Valid @RequestBody PedidoRequest req) {
        return service.crear(req, SesionActual.usuario().orElse(null));
    }

    @GetMapping
    @Operation(summary = "Listar todos los pedidos (ADMIN)", description = "Del más reciente al más antiguo.")
    public List<PedidoResponse> listar() {
        return service.listarTodos();
    }

    @GetMapping("/mios")
    @Operation(summary = "Mis pedidos", description = "Pedidos del usuario de la sesión.")
    public List<PedidoResponse> mios(@AuthenticationPrincipal AuthUser yo) {
        return service.listarDeUsuario(yo.id());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener un pedido", description = "Solo el dueño o un ADMIN.")
    public PedidoResponse obtener(@PathVariable Long id, @AuthenticationPrincipal AuthUser yo) {
        return service.obtener(id, yo);
    }

    @PatchMapping("/{id}/estado")
    @Operation(summary = "Cambiar estado (ADMIN)", description = "pagado, enviado, entregado o cancelado. Cancelar devuelve el stock.")
    public PedidoResponse cambiarEstado(@PathVariable Long id, @Valid @RequestBody EstadoRequest req) {
        return service.cambiarEstado(id, req.estado());
    }
}
