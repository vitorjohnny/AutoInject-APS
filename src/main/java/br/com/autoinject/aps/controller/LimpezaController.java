package br.com.autoinject.aps.controller;

import br.com.autoinject.aps.service.LimpezaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/configuracoes/limpeza")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class LimpezaController {

    private final LimpezaService limpeza;

    @DeleteMapping
    public ResponseEntity<Map<String, String>> limparTudo() {
        try {
            limpeza.limparTudo();
            return ResponseEntity.ok(Map.of("message", "Todas as informações foram excluídas com sucesso."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Erro ao limpar o banco de dados: " + e.getMessage()));
        }
    }
}
