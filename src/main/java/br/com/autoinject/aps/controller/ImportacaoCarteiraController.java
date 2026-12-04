package br.com.autoinject.aps.controller;

import br.com.autoinject.aps.dto.ImportacaoCarteiraResponse;
import br.com.autoinject.aps.service.ImportacaoCarteiraService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/importacao/carteiras")
@RequiredArgsConstructor
public class ImportacaoCarteiraController {
    private final ImportacaoCarteiraService importacao;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImportacaoCarteiraResponse> importar(@RequestParam("arquivo") MultipartFile arquivo) {
        return ResponseEntity.ok(importacao.importar(arquivo));
    }
}
