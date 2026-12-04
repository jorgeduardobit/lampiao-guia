package com.lampiaoguia.backend.dto;

import java.time.LocalDateTime;

public record MinhaAvaliacaoDTO(
    Integer id,
    Integer servicoId,
    String nomeServico,
    Boolean anonima,
    String comentario,
    Integer notaIdentidadeGenero,
    Integer notaNaoDiscriminacao,
    Integer notaInclusao,
    Integer notaAcolhimento,
    Integer notaAtencaoResolucao,
    Double mediaGeral,
    LocalDateTime dataAvaliacaoDateTime
) {}
