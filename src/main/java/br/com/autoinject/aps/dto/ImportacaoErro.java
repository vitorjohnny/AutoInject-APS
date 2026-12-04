package br.com.autoinject.aps.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ImportacaoErro {
    private int linha;
    private String campo;
    private String mensagem;
}
