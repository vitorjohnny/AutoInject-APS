package br.com.autoinject.aps.dto;

import lombok.Builder;
import lombok.Getter;
import java.util.List;

@Getter
@Builder
public class ImportacaoPreviewResponse {
    private String previewId;
    private String arquivo;
    private String tipoArquivo;
    private Long tamanhoBytes;
    private int linhasLidas;
    private int registrosValidos;
    private int registrosInvalidos;
    private List<ImportacaoErro> erros;
    private List<ImportacaoRegistro> dadosParaImportar;
}
