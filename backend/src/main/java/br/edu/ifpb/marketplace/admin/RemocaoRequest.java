package br.edu.ifpb.marketplace.admin;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RemocaoRequest(
        @NotBlank(message = "Obrigatório.") @Size(max = 500, message = "No máximo 500 caracteres.")
        @Schema(description = "Mostrado ao anunciante no perfil dele", example = "Item proibido pelas regras do campus.")
        String motivo) {
}
