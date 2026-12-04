package br.com.autoinject.aps.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ImportacaoCarteiraResponse {
    private int linhasLidas;
    private int clientesImportados;
    private int produtosImportados;
    private int ordensImportadas;
    private int maquinasImportadas;
    private int moldesImportados;
    private int parametrosImportados;
    private int itensCronogramaImportados;
    private String planejamento;
    private String arquivo;
}
