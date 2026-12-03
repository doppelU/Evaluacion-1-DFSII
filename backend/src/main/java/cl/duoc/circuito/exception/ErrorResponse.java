package cl.duoc.circuito.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.Map;

@Schema(description = "Formato de todos los errores de la API")
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErrorResponse(
        @Schema(example = "400") int status,
        @Schema(example = "Datos inválidos") String message,
        @Schema(description = "Errores por campo (solo en validaciones)") Map<String, String> errors,
        Instant timestamp) {

    public ErrorResponse(int status, String message, Map<String, String> errors) {
        this(status, message, errors, Instant.now());
    }

    public static ErrorResponse of(int status, String message) {
        return new ErrorResponse(status, message, null);
    }
}
