package br.com.autoinject.aps.service;

import br.com.autoinject.aps.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class LimpezaService {

    private final ItemPlanejamentoRepository itens;
    private final OrdemProducaoRepository ordens;
    private final PlanejamentoRepository planejamentos;
    private final ParametroProducaoRepository parametros;
    private final ProdutoRepository produtos;
    private final ClienteRepository clientes;
    private final MaquinaRepository maquinas;
    private final MoldeRepository moldes;
    private final ApontamentoProducaoRepository apontamentos;
    private final HistoricoImportacaoRepository historico;

    @Transactional
    public void limparTudo() {
        itens.deleteAll();
        ordens.deleteAll();
        produtos.deleteAll();
        parametros.deleteAll();
        clientes.deleteAll();
        maquinas.deleteAll();
        moldes.deleteAll();
        apontamentos.deleteAll();
        planejamentos.deleteAll();
        historico.deleteAll();
    }
}
