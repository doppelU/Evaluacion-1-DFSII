package cl.duoc.circuito.repository;

import cl.duoc.circuito.entity.Pedido;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    @EntityGraph(attributePaths = {"items", "usuario"})
    List<Pedido> findAllByOrderByIdDesc();

    @EntityGraph(attributePaths = {"items", "usuario"})
    List<Pedido> findByUsuarioIdOrderByIdDesc(Long usuarioId);
}
