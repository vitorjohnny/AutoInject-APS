package br.com.autoinject.aps.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ImportacaoRegistro {
    private String tipo;
    private String identificador;
    private String resumo;
    @Builder.Default
    private Boolean jaExiste = false;
}
