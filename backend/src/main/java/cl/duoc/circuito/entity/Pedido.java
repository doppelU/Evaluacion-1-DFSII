package cl.duoc.circuito.entity;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pedidos")
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Null si la compra se hizo sin iniciar sesión (compra como invitado). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Column(nullable = false)
    private Instant fecha;

    /** pagado, enviado, entregado o cancelado. */
    @Column(nullable = false, length = 20)
    private String estado;

    // Datos del cliente al momento de la compra
    @Column(nullable = false, length = 100) private String clienteNombre;
    @Column(nullable = false, length = 120) private String clienteEmail;
    @Column(length = 20) private String clienteTelefono;

    // Envío
    @Column(nullable = false, length = 20) private String envioTipo;
    @Column(length = 150) private String envioDireccion;
    @Column(length = 80) private String envioComuna;
    @Column(length = 80) private String envioCiudad;
    @Column(nullable = false) private Integer envioCosto;

    // Pago (solo se guardan los últimos 4 dígitos de la tarjeta)
    @Column(nullable = false, length = 20) private String pagoMetodo;
    @Column(length = 4) private String pagoUltimos4;

    @Column(nullable = false) private Integer subtotal;
    @Column(nullable = false) private Integer total;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    private List<PedidoItem> items = new ArrayList<>();

    public void agregarItem(PedidoItem item) {
        item.setPedido(this);
        items.add(item);
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }
    public Instant getFecha() { return fecha; }
    public void setFecha(Instant fecha) { this.fecha = fecha; }
    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }
    public String getClienteNombre() { return clienteNombre; }
    public void setClienteNombre(String v) { this.clienteNombre = v; }
    public String getClienteEmail() { return clienteEmail; }
    public void setClienteEmail(String v) { this.clienteEmail = v; }
    public String getClienteTelefono() { return clienteTelefono; }
    public void setClienteTelefono(String v) { this.clienteTelefono = v; }
    public String getEnvioTipo() { return envioTipo; }
    public void setEnvioTipo(String v) { this.envioTipo = v; }
    public String getEnvioDireccion() { return envioDireccion; }
    public void setEnvioDireccion(String v) { this.envioDireccion = v; }
    public String getEnvioComuna() { return envioComuna; }
    public void setEnvioComuna(String v) { this.envioComuna = v; }
    public String getEnvioCiudad() { return envioCiudad; }
    public void setEnvioCiudad(String v) { this.envioCiudad = v; }
    public Integer getEnvioCosto() { return envioCosto; }
    public void setEnvioCosto(Integer v) { this.envioCosto = v; }
    public String getPagoMetodo() { return pagoMetodo; }
    public void setPagoMetodo(String v) { this.pagoMetodo = v; }
    public String getPagoUltimos4() { return pagoUltimos4; }
    public void setPagoUltimos4(String v) { this.pagoUltimos4 = v; }
    public Integer getSubtotal() { return subtotal; }
    public void setSubtotal(Integer subtotal) { this.subtotal = subtotal; }
    public Integer getTotal() { return total; }
    public void setTotal(Integer total) { this.total = total; }
    public List<PedidoItem> getItems() { return items; }
}
