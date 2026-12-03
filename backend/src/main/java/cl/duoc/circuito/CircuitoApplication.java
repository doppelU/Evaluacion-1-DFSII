package cl.duoc.circuito;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

// Sin usuario en memoria por defecto: la autenticación es solo por JWT
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class CircuitoApplication {
    public static void main(String[] args) {
        SpringApplication.run(CircuitoApplication.class, args);
    }
}
