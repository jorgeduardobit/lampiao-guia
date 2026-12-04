package com.lampiaoguia.backend.dto;

import java.time.LocalDateTime;
import com.lampiaoguia.backend.model.StatusServicoEnum;

public record MinhaSugestaoDTO(
    Integer id,
    String nome,
    String categoria,
    String cidade,
    String estado,
    StatusServicoEnum status,
    LocalDateTime dataCriacao
) {}