package br.com.autoinject.aps.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ImportacaoConfirmacaoRequest {
    private String previewId;
    private String usuarioResponsavel;
}
