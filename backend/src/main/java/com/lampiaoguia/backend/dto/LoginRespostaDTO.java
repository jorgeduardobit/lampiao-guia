
package com.lampiaoguia.backend.dto;

import com.lampiaoguia.backend.model.PerfilEnum;

public record LoginRespostaDTO(
    Integer id,
    String nome,
    PerfilEnum perfil,
    String token
) {
}
