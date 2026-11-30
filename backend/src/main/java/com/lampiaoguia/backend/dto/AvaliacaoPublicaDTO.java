
package com.lampiaoguia.backend.dto;

import java.time.LocalDateTime;

public record AvaliacaoPublicaDTO(
    Integer id,
    Integer servicoId,
    String nomeAutor,
    Boolean anonima,
    boolean minhaAvaliacao,
    String comentario,
    Integer notaIdentidadeGenero,
    Integer notaNaoDiscriminacao,
    Integer notaInclusao,
    Integer notaAcolhimento,
    Integer notaAtencaoResolucao,
    LocalDateTime dataAvaliacao
) {
}
