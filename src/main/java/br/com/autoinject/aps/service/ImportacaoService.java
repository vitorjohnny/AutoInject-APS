package br.com.autoinject.aps.service;

import br.com.autoinject.aps.dto.*;
import br.com.autoinject.aps.model.*;
import br.com.autoinject.aps.repository.*;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ImportacaoService {

    private final ImportacaoCarteiraService importacaoCarteira;
    private final HistoricoImportacaoRepository historico;
    private final ClienteRepository clientes;
    private final ProdutoRepository produtos;
    private final OrdemProducaoRepository ordens;
    private final MaquinaRepository maquinas;
    private final MoldeRepository moldes;
    private final ParametroProducaoRepository parametros;
    private final PlanejamentoRepository planejamentos;
    private final ItemPlanejamentoRepository itens;

    private final Map<String, Path> tempFiles = new ConcurrentHashMap<>();

    private static final long MAX_SIZE = 10L * 1024 * 1024;
    private static final Set<String> EXTENSOES_PERMITIDAS = Set.of("xlsx", "csv");

    public ImportacaoPreviewResponse preview(MultipartFile arquivo) {
        validarArquivo(arquivo);

        String nomeArquivo = arquivo.getOriginalFilename();
        String extensao = extensaoDe(nomeArquivo);
        String previewId = UUID.randomUUID().toString();

        Path tempDir;
        try {
            tempDir = Files.createTempDirectory("autoinject-importacao-");
        } catch (IOException e) {
            throw new IllegalArgumentException("Não foi possível criar diretório temporário.");
        }
        Path tempFile = tempDir.resolve(arquivo.getOriginalFilename());
        try {
            arquivo.transferTo(tempFile);
        } catch (IOException e) {
            removerTempQuietamente(tempDir);
            throw new IllegalArgumentException("Não foi possível armazenar o arquivo temporariamente.");
        }
        tempFiles.put(previewId, tempFile);

        try {
            if ("xlsx".equals(extensao)) {
                return previewXlsx(tempFile, nomeArquivo, arquivo.getSize(), previewId);
            } else {
                return previewCsv(tempFile, nomeArquivo, arquivo.getSize(), previewId);
            }
        } catch (Exception e) {
            removerTempQuietamente(tempFile.getParent());
            tempFiles.remove(previewId);
            throw new IllegalArgumentException("Erro ao interpretar o arquivo: " + e.getMessage());
        }
    }

    @Transactional
    public ImportacaoCarteiraResponse confirmar(String previewId, String usuarioResponsavel) {
        Path tempFile = tempFiles.get(previewId);
        if (tempFile == null || !Files.exists(tempFile)) {
            throw new IllegalArgumentException("Pré-visualização não encontrada ou expirada. Envie o arquivo novamente.");
        }

        String nomeArquivo = tempFile.getFileName().toString();
        String extensao = extensaoDe(nomeArquivo);
        Long tamanhoBytes;
        try {
            tamanhoBytes = Files.size(tempFile);
        } catch (IOException e) {
            tamanhoBytes = 0L;
        }

        byte[] conteudo;
        try {
            conteudo = Files.readAllBytes(tempFile);
        } catch (IOException e) {
            throw new IllegalArgumentException("Não foi possível ler o arquivo temporário para confirmação.");
        }

        MultipartFile multipart = new SimpleMultipartFile(conteudo, nomeArquivo,
                "csv".equals(extensao) ? "text/csv" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");

        ImportacaoCarteiraResponse resultado;
        try {
            resultado = importacaoCarteira.importar(multipart);
        } catch (Exception e) {
            gravarHistorico(usuarioResponsavel, nomeArquivo, extensao, tamanhoBytes, "FALHA", 0, 0, 0,
                    "Erro ao persistir: " + e.getMessage(), tempFile.toString());
            throw e;
        }

        int lidos = resultado.getLinhasLidas();
        int validos = resultado.getClientesImportados() + resultado.getProdutosImportados()
                + resultado.getOrdensImportadas() + resultado.getMaquinasImportadas()
                + resultado.getMoldesImportados() + resultado.getParametrosImportados()
                + resultado.getItensCronogramaImportados();
        int invalidos = Math.max(0, lidos - validos);

        String resultadoJson = String.format(
                "{\"clientes\":%d,\"produtos\":%d,\"ordens\":%d,\"maquinas\":%d,\"moldes\":%d,\"parametros\":%d,\"itensPlanejamento\":%d,\"planejamento\":\"%s\"}",
                resultado.getClientesImportados(), resultado.getProdutosImportados(), resultado.getOrdensImportadas(),
                resultado.getMaquinasImportadas(), resultado.getMoldesImportados(), resultado.getParametrosImportados(),
                resultado.getItensCronogramaImportados(), resultado.getPlanejamento());

        gravarHistorico(usuarioResponsavel, nomeArquivo, extensao, tamanhoBytes, "CONFIRMADO", lidos, validos, invalidos,
                resultadoJson, tempFile.toString());

        removerTempQuietamente(tempFile.getParent());
        tempFiles.remove(previewId);

        return resultado;
    }

    private ImportacaoPreviewResponse previewXlsx(Path tempFile, String nomeArquivo, Long tamanhoBytes,
                                                  String previewId) {
        List<ImportacaoRegistro> registros = new ArrayList<>();
        List<ImportacaoErro> erros = new ArrayList<>();
        int linhasLidas = 0;

        // Estruturas para deduplicação e rastreamento de entidades únicas
        Map<String, String> clientesMap = new LinkedHashMap<>(); // codigo -> nome
        Map<String, String> produtosMap = new LinkedHashMap<>(); // codigo -> descricao
        Map<String, OrdemInfo> ordensMap = new LinkedHashMap<>(); // numeroOrdem -> info
        Map<String, Boolean> maquinasMap = new LinkedHashMap<>(); // codigo -> existe
        Map<String, Boolean> moldesMap = new LinkedHashMap<>(); // codigo -> existe

        try (Workbook workbook = WorkbookFactory.create(tempFile.toFile())) {
            Sheet carteira = acharAba(workbook, "CARTEIRA_JULHO");
            if (carteira == null) {
                erros.add(ImportacaoErro.builder().linha(0).campo("aba")
                        .mensagem("A aba CARTEIRA_JULHO não foi encontrada no arquivo.").build());
                return montarPreview(previewId, nomeArquivo, "xlsx", tamanhoBytes, 0, 0, 0, erros, registros);
            }

            DataFormatter fmt = new DataFormatter(new java.util.Locale("pt", "BR"));
            FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();
            int header = localizarCabecalho(carteira, fmt, evaluator);
            if (header < 0) {
                erros.add(ImportacaoErro.builder().linha(0).campo("cabecalho")
                        .mensagem("Não foi possível localizar o cabeçalho da aba CARTEIRA_JULHO.").build());
                return montarPreview(previewId, nomeArquivo, "xlsx", tamanhoBytes, 0, 0, 0, erros, registros);
            }

            for (int r = header + 1; r <= carteira.getLastRowNum(); r++) {
                Row row = carteira.getRow(r);
                if (row == null) continue;

                String clienteCodigo = texto(row, 0, fmt, evaluator);
                String clienteNome = texto(row, 1, fmt, evaluator);
                String produtoCodigo = texto(row, 2, fmt, evaluator);
                String descricao = texto(row, 3, fmt, evaluator);
                if (clienteCodigo.isBlank() || produtoCodigo.isBlank() || descricao.isBlank()) continue;

                LocalDateTime entrega = data(row.getCell(6), evaluator);
                int quantidade = inteiro(row, 7, fmt, evaluator, 0);
                if (entrega == null || quantidade < 1) {
                    erros.add(ImportacaoErro.builder().linha(r + 1).campo("linha")
                            .mensagem("Data de entrega ou quantidade inválida.").build());
                    continue;
                }

                linhasLidas++;

                // Clientes únicos
                clientesMap.putIfAbsent(clienteCodigo, clienteNome);

                // Produtos únicos
                produtosMap.putIfAbsent(produtoCodigo, descricao);

                // Ordens únicas
                String numeroOrdem = numeroOrdem(entrega.toLocalDate(), clienteCodigo, produtoCodigo);
                ordensMap.putIfAbsent(numeroOrdem, new OrdemInfo(numeroOrdem, quantidade, entrega));

                // Máquinas únicas
                String mc = texto(row, 4, fmt, evaluator);
                if (!mc.isBlank()) {
                    maquinasMap.putIfAbsent(mc, maquinas.findByCodigo(mc).isPresent());
                }

                // Moldes únicos
                String moldCode = texto(row, 5, fmt, evaluator);
                if (!moldCode.isBlank()) {
                    moldesMap.putIfAbsent(moldCode, moldes.findByCodigo(moldCode).isPresent());
                }
            }
        } catch (IOException e) {
            throw new IllegalArgumentException("Não foi possível ler a planilha.", e);
        }

        // Validações contra o banco para entidades únicas apenas
        for (Map.Entry<String, String> entry : clientesMap.entrySet()) {
            String codigo = entry.getKey();
            boolean existe = clientes.findByCodigo(codigo).isPresent();
            if (!existe) {
                erros.add(ImportacaoErro.builder().linha(0).campo("cliente")
                        .mensagem("Cliente '" + codigo + "' não encontrado no banco e será recriado.").build());
            }
            registros.add(ImportacaoRegistro.builder()
                    .tipo("CLIENTE").identificador(codigo).resumo(entry.getValue())
                    .jaExiste(existe).build());
        }

        for (Map.Entry<String, String> entry : produtosMap.entrySet()) {
            String codigo = entry.getKey();
            boolean existe = produtos.findByCodigo(codigo).isPresent();
            if (!existe) {
                erros.add(ImportacaoErro.builder().linha(0).campo("produto")
                        .mensagem("Produto '" + codigo + "' não encontrado no banco e será recriado.").build());
            }
            registros.add(ImportacaoRegistro.builder()
                    .tipo("PRODUTO").identificador(codigo).resumo(entry.getValue())
                    .jaExiste(existe).build());
        }

        for (OrdemInfo ordem : ordensMap.values()) {
            boolean clienteExiste = clientes.findByCodigo(ordem.clienteCodigo).isPresent();
            boolean produtoExiste = produtos.findByCodigo(ordem.produtoCodigo).isPresent();
            boolean ordemExiste = ordens.findByNumero(ordem.numero).isPresent();

            if (!clienteExiste || !produtoExiste) {
                erros.add(ImportacaoErro.builder().linha(0).campo("ordem")
                        .mensagem("Ordem '" + ordem.numero + "' referencia cliente ou produto inexistente.").build());
            }
            registros.add(ImportacaoRegistro.builder()
                    .tipo("ORDEM_PRODUCAO").identificador(ordem.numero)
                    .resumo("Qtd: " + ordem.quantidade + ", entrega: " + ordem.entrega.toLocalDate())
                    .jaExiste(ordemExiste).build());
        }

        for (Map.Entry<String, Boolean> entry : maquinasMap.entrySet()) {
            String codigo = entry.getKey();
            boolean existe = entry.getValue();
            if (!existe) {
                erros.add(ImportacaoErro.builder().linha(0).campo("maquina")
                        .mensagem("Máquina '" + codigo + "' não encontrada no banco e será recriada.").build());
            }
            registros.add(ImportacaoRegistro.builder()
                    .tipo("MAQUINA").identificador(codigo).resumo("Injetora " + codigo)
                    .jaExiste(existe).build());
        }

        for (Map.Entry<String, Boolean> entry : moldesMap.entrySet()) {
            String codigo = entry.getKey();
            boolean existe = entry.getValue();
            if (!existe) {
                erros.add(ImportacaoErro.builder().linha(0).campo("molde")
                        .mensagem("Molde '" + codigo + "' não encontrado no banco e será recriado.").build());
            }
            registros.add(ImportacaoRegistro.builder()
                    .tipo("MOLDE").identificador(codigo).resumo("Molde " + codigo)
                    .jaExiste(existe).build());
        }

        int registrosValidos = registros.size();
        int registrosInvalidos = erros.size();
        return montarPreview(previewId, nomeArquivo, "xlsx", tamanhoBytes, linhasLidas,
                registrosValidos, registrosInvalidos, erros, registros);
    }

    private static class OrdemInfo {
        final String numero;
        final int quantidade;
        final LocalDateTime entrega;
        final String clienteCodigo;
        final String produtoCodigo;

        OrdemInfo(String numero, int quantidade, LocalDateTime entrega) {
            this.numero = numero;
            this.quantidade = quantidade;
            this.entrega = entrega;
            // Extrair códigos do número da ordem: CAR-YYYYMM-cliente-produto
            String[] partes = numero.split("-");
            this.clienteCodigo = partes.length > 2 ? partes[2] : "";
            this.produtoCodigo = partes.length > 3 ? partes[3] : "";
        }
    }

    private ImportacaoPreviewResponse previewCsv(Path tempFile, String nomeArquivo, Long tamanhoBytes,
                                                 String previewId) {
        int linhasLidas = 0;
        List<ImportacaoRegistro> registros = new ArrayList<>();
        List<ImportacaoErro> erros = new ArrayList<>();
        Set<String> vistos = new HashSet<>();

        try (var reader = Files.newBufferedReader(tempFile)) {
            String linha = reader.readLine(); // cabeçalho
            int numeroLinha = 1;
            while ((linha = reader.readLine()) != null) {
                numeroLinha++;
                String[] cols = linha.split(";", -1);
                if (cols.length < 3) {
                    cols = linha.split(",", -1);
                }
                if (cols.length < 3) continue;
                String clienteCodigo = cols[0].trim();
                String produtoCodigo = cols[1].trim();
                String descricao = cols[2].trim();
                if (clienteCodigo.isBlank() || produtoCodigo.isBlank() || descricao.isBlank()) {
                    erros.add(ImportacaoErro.builder().linha(numeroLinha).campo("linha")
                            .mensagem("Campos obrigatórios ausentes.").build());
                    continue;
                }
                linhasLidas++;
                if (vistos.add(clienteCodigo)) {
                    registros.add(ImportacaoRegistro.builder().tipo("CLIENTE").identificador(clienteCodigo)
                            .resumo(descricao).build());
                }
                if (vistos.add(produtoCodigo)) {
                    registros.add(ImportacaoRegistro.builder().tipo("PRODUTO").identificador(produtoCodigo)
                            .resumo(descricao).build());
                }
            }
        } catch (IOException e) {
            throw new IllegalArgumentException("Não foi possível ler o CSV.", e);
        }

        return montarPreview(previewId, nomeArquivo, "csv", tamanhoBytes, linhasLidas, registros.size(),
                erros.size(), erros, registros);
    }

    private ImportacaoPreviewResponse montarPreview(String previewId, String nomeArquivo, String tipoArquivo,
                                                    Long tamanhoBytes, int linhasLidas, int registrosValidos,
                                                    int registrosInvalidos, List<ImportacaoErro> erros,
                                                    List<ImportacaoRegistro> dadosParaImportar) {
        return ImportacaoPreviewResponse.builder()
                .previewId(previewId)
                .arquivo(nomeArquivo)
                .tipoArquivo(tipoArquivo)
                .tamanhoBytes(tamanhoBytes)
                .linhasLidas(linhasLidas)
                .registrosValidos(registrosValidos)
                .registrosInvalidos(registrosInvalidos)
                .erros(erros)
                .dadosParaImportar(dadosParaImportar)
                .build();
    }

    private void validarArquivo(MultipartFile arquivo) {
        if (arquivo == null || arquivo.isEmpty()) {
            throw new IllegalArgumentException("Selecione um arquivo para importação.");
        }
        String nomeArquivo = arquivo.getOriginalFilename();
        if (nomeArquivo == null || nomeArquivo.isBlank()) {
            throw new IllegalArgumentException("Nome do arquivo inválido.");
        }
        String extensao = extensaoDe(nomeArquivo);
        if (!EXTENSOES_PERMITIDAS.contains(extensao)) {
            throw new IllegalArgumentException("Formato não suportado. Use .xlsx ou .csv.");
        }
        if (arquivo.getSize() > MAX_SIZE) {
            throw new IllegalArgumentException("Arquivo muito grande. Limite de 10 MB.");
        }

        String contentType = arquivo.getContentType();
        if ("xlsx".equals(extensao)) {
            boolean valido = contentType == null
                    || contentType.contains("spreadsheetml")
                    || contentType.contains("vnd.openxmlformats");
            if (!valido && !contentTypeContainsOctetStream(contentType)) {
                throw new IllegalArgumentException("O arquivo .xlsx não é uma planilha válida.");
            }
        } else if ("csv".equals(extensao)) {
            boolean valido = contentType == null || contentType.contains("csv")
                    || contentType.contains("text/plain") || contentType.contains("octet-stream");
            if (!valido) {
                throw new IllegalArgumentException("O arquivo .csv não é um texto válido.");
            }
        }
    }

    private boolean contentTypeContainsOctetStream(String contentType) {
        return contentType != null && contentType.contains("octet-stream");
    }

    private String extensaoDe(String nomeArquivo) {
        int ponto = nomeArquivo.lastIndexOf('.');
        if (ponto < 0) return "";
        return nomeArquivo.substring(ponto + 1).toLowerCase(Locale.ROOT);
    }

    private void gravarHistorico(String usuarioResponsavel, String nomeArquivo, String extensao,
                                 Long tamanhoBytes, String status, int lidos, int validos, int invalidos,
                                 String resultadoJson, String arquivoOrigem) {
        HistoricoImportacao h = HistoricoImportacao.builder()
                .usuarioResponsavel(usuarioResponsavel != null ? usuarioResponsavel : "sistema")
                .nomeArquivo(nomeArquivo)
                .tipoArquivo(extensao)
                .tamanhoBytes(tamanhoBytes)
                .status(status)
                .registrosLidos(lidos)
                .registrosValidos(validos)
                .registrosInvalidos(invalidos)
                .resultadoJson(resultadoJson)
                .dataImportacao(LocalDateTime.now())
                .arquivoOrigem(arquivoOrigem)
                .build();
        historico.save(h);
    }

    public void excluirHistorico(Long id) {
        if (!historico.existsById(id)) {
            throw new IllegalArgumentException("Histórico de importação não encontrado: " + id);
        }
        historico.deleteById(id);
    }

    public List<HistoricoImportacao> listarHistorico() {
        return historico.findAllByOrderByDataImportacaoDesc();
    }

    private void removerTempQuietamente(Path path) {
        if (path == null) return;
        try {
            if (Files.isDirectory(path)) {
                Files.walk(path)
                        .sorted(Comparator.reverseOrder())
                        .forEach(p -> { try { Files.deleteIfExists(p); } catch (IOException ignored) {} });
            } else {
                Files.deleteIfExists(path);
            }
        } catch (IOException ignored) {}
    }

    private Sheet acharAba(Workbook wb, String nome) {
        String alvo = normalizar(nome);
        for (Sheet s : wb) {
            if (normalizar(s.getSheetName()).startsWith(alvo)) return s;
        }
        return null;
    }

    private String normalizar(String value) {
        if (value == null) return "";
        return java.text.Normalizer.normalize(value, java.text.Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "").toUpperCase(java.util.Locale.ROOT)
                .replaceAll("[^A-Z0-9]", "");
    }

    private int localizarCabecalho(Sheet s, DataFormatter f, FormulaEvaluator e) {
        for (int r = 0; r <= Math.min(s.getLastRowNum(), 10); r++) {
            Row row = s.getRow(r);
            if (row != null && normalizar(texto(row, 0, f, e)).contains("NCLIENTE")
                    && normalizar(texto(row, 2, f, e)).contains("PRODUTO")) return r;
        }
        return -1;
    }

    private String texto(Row row, int index, DataFormatter f, FormulaEvaluator e) {
        if (row == null || row.getCell(index) == null) return "";
        return f.formatCellValue(row.getCell(index), e).trim();
    }

    private int inteiro(Row row, int index, DataFormatter f, FormulaEvaluator e, int padrao) {
        try {
            Cell cell = row == null ? null : row.getCell(index);
            if (cell == null) return padrao;
            if (cell.getCellType() == CellType.FORMULA) e.evaluateFormulaCell(cell);
            if (cell.getCellType() == CellType.NUMERIC) return (int) Math.round(cell.getNumericCellValue());
            String s = texto(row, index, f, e).replace(".", "").replace(",", ".");
            return (int) Double.parseDouble(s);
        } catch (Exception ex) {
            return padrao;
        }
    }

    private LocalDateTime data(Cell cell, FormulaEvaluator eval) {
        if (cell == null) return null;
        try {
            CellType type = cell.getCellType() == CellType.FORMULA ? eval.evaluateFormulaCell(cell) : cell.getCellType();
            if (type == CellType.NUMERIC && DateUtil.isCellDateFormatted(cell)) {
                return cell.getLocalDateTimeCellValue();
            }
            if (type == CellType.NUMERIC) {
                return DateUtil.getJavaDate(cell.getNumericCellValue()).toInstant()
                        .atZone(java.time.ZoneId.systemDefault()).toLocalDateTime();
            }
            String value = cell.getStringCellValue().trim();
            if (value.isBlank()) return null;
            return java.time.LocalDate.parse(value).atStartOfDay();
        } catch (Exception ex) {
            return null;
        }
    }

    private String numeroOrdem(java.time.LocalDate entrega, String cliente, String produto) {
        return "CAR-" + entrega.getYear()
                + String.format("%02d", entrega.getMonthValue()) + "-" + cliente.trim() + "-" + produto.trim();
    }
}
