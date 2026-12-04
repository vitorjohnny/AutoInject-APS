package br.com.autoinject.aps.repository;

import br.com.autoinject.aps.model.HistoricoImportacao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HistoricoImportacaoRepository extends JpaRepository<HistoricoImportacao, Long> {

    boolean existsByNomeArquivoAndStatus(String nomeArquivo, String status);

    List<HistoricoImportacao> findAllByOrderByDataImportacaoDesc();
}
