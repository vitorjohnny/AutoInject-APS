package br.com.autoinject.aps.controller;

import br.com.autoinject.aps.dto.*;
import br.com.autoinject.aps.model.HistoricoImportacao;
import br.com.autoinject.aps.service.ImportacaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/importacao")
@RequiredArgsConstructor
public class ImportacaoPreviewController {

    private final ImportacaoService importacao;

    @PostMapping(value = "/preview", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImportacaoPreviewResponse> preview(@RequestParam("arquivo") MultipartFile arquivo) {
        return ResponseEntity.ok(importacao.preview(arquivo));
    }

    @PostMapping("/confirmar")
    public ResponseEntity<ImportacaoCarteiraResponse> confirmar(
            @RequestParam("previewId") String previewId,
            @RequestParam("usuarioResponsavel") String usuarioResponsavel) {
        return ResponseEntity.ok(importacao.confirmar(previewId, usuarioResponsavel));
    }

    @DeleteMapping("/historico/{id}")
    public ResponseEntity<Void> excluirHistorico(@PathVariable("id") Long id) {
        importacao.excluirHistorico(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/historico")
    public ResponseEntity<List<HistoricoImportacao>> listarHistorico() {
        return ResponseEntity.ok(importacao.listarHistorico());
    }
}
