package br.com.autoinject.aps.service;

import br.com.autoinject.aps.dto.ImportacaoCarteiraResponse;
import br.com.autoinject.aps.model.*;
import br.com.autoinject.aps.repository.*;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ImportacaoCarteiraService {
    private final ClienteRepository clientes;
    private final ProdutoRepository produtos;
    private final OrdemProducaoRepository ordens;
    private final MaquinaRepository maquinas;
    private final MoldeRepository moldes;
    private final ParametroProducaoRepository parametros;
    private final PlanejamentoRepository planejamentos;
    private final ItemPlanejamentoRepository itens;

    @Transactional
    public ImportacaoCarteiraResponse importar(MultipartFile arquivo) {
        if (arquivo == null || arquivo.isEmpty()) throw new IllegalArgumentException("Selecione uma planilha .xlsx.");
        String nomeArquivo = arquivo.getOriginalFilename();
        if (nomeArquivo == null || !nomeArquivo.toLowerCase(Locale.ROOT).endsWith(".xlsx"))
            throw new IllegalArgumentException("O formato aceito é .xlsx.");

        try (Workbook workbook = WorkbookFactory.create(arquivo.getInputStream())) {
            Sheet carteira = acharAba(workbook, "CARTEIRA_JULHO");
            if (carteira == null) throw new IllegalArgumentException("A aba CARTEIRA_JULHO não foi encontrada.");
            DataFormatter fmt = new DataFormatter(new Locale("pt", "BR"));
            FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();
            ImportacaoCarteiraResponse.ImportacaoCarteiraResponseBuilder resumo = ImportacaoCarteiraResponse.builder()
                    .arquivo(arquivo.getOriginalFilename());
            Map<String, OrdemProducao> ordensPorProduto = new HashMap<>();
            Map<String, Produto> produtosImportados = new HashMap<>();
            Map<String, Integer> ciclos = new HashMap<>();
            Map<String, Integer> cavidades = new HashMap<>();
            Map<String, Boolean> montados = new HashMap<>();
            int lidas = 0, cli = 0, prod = 0, op = 0, maq = 0, mol = 0, par = 0, cron = 0;

            Sheet dadosMaquinaMolde = acharAba(workbook, "MAQUINA_MOLDE_CAVIDADE_TROCADOR");
            if (dadosMaquinaMolde != null) {
                for (int r = 1; r <= dadosMaquinaMolde.getLastRowNum(); r++) {
                    Row row = dadosMaquinaMolde.getRow(r); if (row == null) continue;
                    String maquinaCodigo = texto(row, 0, fmt, evaluator), moldeCodigo = texto(row, 1, fmt, evaluator);
                    if (maquinaCodigo.isBlank() || moldeCodigo.isBlank()) continue;
                    int cav = inteiro(row, 2, fmt, evaluator, 1), ciclo = inteiro(row, 3, fmt, evaluator, 0);
                    String key = maquinaCodigo + "|" + moldeCodigo;
                    cavidades.put(key, cav); ciclos.put(key, ciclo);
                    if (maquinas.findByCodigo(maquinaCodigo).isEmpty()) {
                        maquinas.save(Maquina.builder().codigo(maquinaCodigo).nome("Injetora " + maquinaCodigo)
                                .setor("INJEÇÃO").tonelagem(0d).capacidade(0d).situacao("LIBERADA")
                                .maquinaFixa(false).ativo(true).build()); maq++;
                    }
                    if (moldes.findByCodigo(moldeCodigo).isEmpty()) {
                        moldes.save(Molde.builder().codigo(moldeCodigo).descricao("Molde " + moldeCodigo)
                                .cavidadesPadrao(cav).situacao("DISPONIVEL").ativo(true).build()); mol++;
                    }
                }
            }
            Sheet fixas = acharAba(workbook, "MAQUINA_QUANT_TROCADOR");
            if (fixas != null) for (int r=1;r<=fixas.getLastRowNum();r++) {
                Row row=fixas.getRow(r); if(row==null) continue;
                maquinas.findByCodigo(texto(row,0,fmt,evaluator)).ifPresent(m -> {
                    m.setMaquinaFixa("SIM".equalsIgnoreCase(texto(row,2,fmt,evaluator))); maquinas.save(m);
                });
            }

            int header = localizarCabecalho(carteira, fmt, evaluator);
            if (header < 0) throw new IllegalArgumentException("Não encontrei os cabeçalhos da aba CARTEIRA_JULHO.");
            for (int r = header + 1; r <= carteira.getLastRowNum(); r++) {
                Row row = carteira.getRow(r); if (row == null) continue;
                String clienteCodigo = texto(row,0,fmt,evaluator), clienteNome = texto(row,1,fmt,evaluator);
                String produtoCodigo = texto(row,2,fmt,evaluator), descricao = texto(row,3,fmt,evaluator);
                if (clienteCodigo.isBlank() || produtoCodigo.isBlank() || descricao.isBlank()) continue;
                LocalDateTime entrega = data(row.getCell(6), evaluator);
                int quantidade = inteiro(row,7,fmt,evaluator,0);
                if (entrega == null || quantidade < 1) continue;
                lidas++;

                Optional<Cliente> clienteExistente = clientes.findByCodigo(clienteCodigo);
                Cliente cliente = clienteExistente.orElseGet(() -> clientes.save(Cliente.builder()
                        .codigo(clienteCodigo).razaoSocial(clienteNome).nomeFantasia(clienteNome).ativo(true).build()));
                if (clienteExistente.isEmpty()) cli++;
                // Códigos de produto são únicos no cadastro atual; quando a carteira traz a mesma peça,
                // atualizamos seus dados sem duplicar o cadastro.
                Produto produto = produtos.findByCodigo(produtoCodigo).orElse(null);
                if (produto == null) {
                    produto = produtos.save(Produto.builder().codigo(produtoCodigo).descricao(descricao)
                            .unidadeMedida("UN").montado(descricao.toUpperCase(Locale.ROOT).contains("MONTADO"))
                            .cliente(cliente).ativo(true).build()); prod++;
                } else {
                    produto.setDescricao(descricao); produto.setCliente(cliente);
                    produto.setMontado(descricao.toUpperCase(Locale.ROOT).contains("MONTADO"));
                    produto = produtos.save(produto);
                }
                produtosImportados.put(produtoCodigo, produto);

                String numero = numeroOrdem(entrega.toLocalDate(), clienteCodigo, produtoCodigo);
                OrdemProducao ordem = ordens.findByNumero(numero).orElse(null);
                if (ordem == null) {
                    ordem = ordens.save(OrdemProducao.builder().numero(numero).cliente(cliente).produto(produto)
                            .quantidadePlanejada(quantidade).quantidadeProduzida(0).dataEntrega(entrega)
                            .prioridade(1).status("PLANEJADA").arquivoOrigem(arquivo.getOriginalFilename())
                            .dataImportacao(LocalDateTime.now()).ativo(true).build()); op++;
                } else {
                    ordem.setQuantidadePlanejada(quantidade); ordem.setDataEntrega(entrega);
                    ordem.setCliente(cliente); ordem.setProduto(produto); ordem.setArquivoOrigem(arquivo.getOriginalFilename());
                    ordem.setDataImportacao(LocalDateTime.now()); ordem = ordens.save(ordem);
                }
                ordensPorProduto.put(produtoCodigo + "|" + clienteCodigo, ordem);

                String mc = texto(row,4,fmt,evaluator), moldCode = texto(row,5,fmt,evaluator);
                if (!mc.isBlank() && !moldCode.isBlank()) {
                    Maquina maquina = maquinas.findByCodigo(mc).orElse(null);
                    Molde molde = moldes.findByCodigo(moldCode).orElse(null);
                    Integer ciclo = ciclos.get(mc + "|" + moldCode);
                    if (maquina != null && molde != null && ciclo != null && ciclo > 0 &&
                            !parametros.existsByProdutoAndMaquinaAndMolde(produto, maquina, molde)) {
                        parametros.save(ParametroProducao.builder().produto(produto).maquina(maquina).molde(molde)
                                .cicloSegundos(ciclo).ativo(true).build()); par++;
                    }
                }
            }

            cron = importarCronograma(workbook, fmt, evaluator, ordensPorProduto, produtosImportados, ciclos, cavidades, montados);
            return resumo.linhasLidas(lidas).clientesImportados(cli).produtosImportados(prod)
                    .ordensImportadas(op).maquinasImportadas(maq).moldesImportados(mol)
                    .parametrosImportados(par).itensCronogramaImportados(cron)
                    .planejamento("CARTEIRA_2026_07").build();
        } catch (IOException e) {
            throw new IllegalArgumentException("Não foi possível ler a planilha enviada.", e);
        }
    }

    private int importarCronograma(Workbook wb, DataFormatter fmt, FormulaEvaluator eval,
            Map<String, OrdemProducao> ordensPorProduto, Map<String, Produto> produtosImportados,
            Map<String,Integer> ciclos, Map<String,Integer> cavidades, Map<String,Boolean> montados) {
        Sheet sheet = acharAba(wb, "CRONOGRAMA"); if (sheet == null) return 0;
        Sheet carteira = acharAba(wb, "CARTEIRA_JULHO");
        Map<String,String> clientePorProduto = new HashMap<>();
        for (int r=1;r<=carteira.getLastRowNum();r++) { Row row=carteira.getRow(r); if(row!=null) {
            String sku=texto(row,2,fmt,eval), cli=texto(row,0,fmt,eval); if(!sku.isBlank()) clientePorProduto.put(sku,cli);
        }}
        LocalDateTime inicioPeriodo=null, fimPeriodo=null;
        int importados=0, sequencia=1;
        for(int r=1;r<=sheet.getLastRowNum();r++) {
            Row row=sheet.getRow(r); if(row==null) continue;
            String sku=texto(row,0,fmt,eval); if(sku.isBlank()) continue;
            String clienteCodigo=clientePorProduto.get(sku);
            OrdemProducao ordem=ordensPorProduto.get(sku+"|"+clienteCodigo);
            if(ordem==null) continue;
            String maquinaCodigo=texto(row,2,fmt,eval), moldeCodigo=texto(row,3,fmt,eval);
            Maquina maquina=maquinas.findByCodigo(maquinaCodigo).orElse(null);
            Molde molde=moldes.findByCodigo(moldeCodigo).orElse(null);
            if(maquina==null || molde==null) continue;
            LocalDateTime inicio=data(row.getCell(15),eval), fim=data(row.getCell(16),eval);
            if(inicio==null) inicio=data(row.getCell(8),eval);
            if(fim==null) fim=data(row.getCell(9),eval);
            if(inicio==null || fim==null || fim.isBefore(inicio)) continue;
            if(inicioPeriodo==null || inicio.isBefore(inicioPeriodo)) inicioPeriodo=inicio;
            if(fimPeriodo==null || fim.isAfter(fimPeriodo)) fimPeriodo=fim;
            int qtd=inteiro(row,10,fmt,eval,ordem.getQuantidadePlanejada());
            // Cria/atualiza o planejamento agregado mais abaixo, depois de conhecer o intervalo da carteira.
            importados++;
        }
        if(importados==0) return 0;
        String codigo="CARTEIRA_"+inicioPeriodo.toLocalDate().getYear()+"_"+String.format("%02d",inicioPeriodo.toLocalDate().getMonthValue());
        LocalDateTime dataInicio=inicioPeriodo.toLocalDate().atStartOfDay(), dataFim=fimPeriodo.toLocalDate().atTime(23,59);
        Planejamento planejamento=planejamentos.findByCodigo(codigo).orElseGet(() -> planejamentos.save(Planejamento.builder()
                .codigo(codigo).descricao("Cronograma importado da carteira de vendas").dataInicio(dataInicio)
                .dataFim(dataFim).ativo(true).build()));
        planejamento.setDataInicio(dataInicio); planejamento.setDataFim(dataFim); planejamento.setAtivo(true);
        planejamento=planejamentos.save(planejamento);
        importados=0;
        for(int r=1;r<=sheet.getLastRowNum();r++) {
            Row row=sheet.getRow(r); if(row==null) continue;
            String sku=texto(row,0,fmt,eval); if(sku.isBlank()) continue;
            String clienteCodigo=clientePorProduto.get(sku); OrdemProducao ordem=ordensPorProduto.get(sku+"|"+clienteCodigo);
            Maquina maquina=maquinas.findByCodigo(texto(row,2,fmt,eval)).orElse(null);
            Molde molde=moldes.findByCodigo(texto(row,3,fmt,eval)).orElse(null);
            if(ordem==null || maquina==null || molde==null) continue;
            LocalDateTime inicio=data(row.getCell(15),eval), fim=data(row.getCell(16),eval);
            if(inicio==null) inicio=data(row.getCell(8),eval); if(fim==null) fim=data(row.getCell(9),eval);
            if(inicio==null || fim==null || fim.isBefore(inicio)) continue;
            ItemPlanejamento item=itens.findByAtivoTrue().stream().filter(i -> i.getOrdemProducao().getId().equals(ordem.getId()) &&
                    i.getMaquina().getId().equals(maquina.getId()) && i.getMolde()!=null && i.getMolde().getId().equals(molde.getId()))
                    .findFirst().orElse(null);
            if(item==null) item=ItemPlanejamento.builder().planejamento(planejamento).ordemProducao(ordem).maquina(maquina).molde(molde)
                    .sequencia(sequencia++).ativo(true).build();
            item.setPlanejamento(planejamento); item.setInicioPrevisto(inicio); item.setFimPrevisto(fim);
            item.setQuantidadeProgramada(inteiro(row,10,fmt,eval,ordem.getQuantidadePlanejada()));
            item.setStatus("PLANEJADO"); item.setRiscoAtraso(fim.toLocalDate().isAfter(ordem.getDataEntrega().toLocalDate()));
            itens.save(item); importados++;
        }
        return importados;
    }

    private String numeroOrdem(LocalDate entrega, String cliente, String produto) {
        return "CAR-"+entrega.getYear()+String.format("%02d",entrega.getMonthValue())+"-"+cliente.trim()+"-"+produto.trim();
    }
    private Sheet acharAba(Workbook wb,String nome) {
        String alvo=normalizar(nome);
        for(Sheet s:wb) if(normalizar(s.getSheetName()).startsWith(alvo)) return s;
        return null;
    }
    private String normalizar(String value) { return value==null?"":java.text.Normalizer.normalize(value,java.text.Normalizer.Form.NFD)
            .replaceAll("\\p{M}","").toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9]",""); }
    private int localizarCabecalho(Sheet s,DataFormatter f,FormulaEvaluator e) {
        for(int r=0;r<=Math.min(s.getLastRowNum(),10);r++){ Row row=s.getRow(r); if(row!=null && normalizar(texto(row,0,f,e)).contains("NCLIENTE") && normalizar(texto(row,2,f,e)).contains("PRODUTO")) return r; }
        return -1;
    }
    private String texto(Row row,int index,DataFormatter f,FormulaEvaluator e) {
        if(row==null || row.getCell(index)==null) return "";
        return f.formatCellValue(row.getCell(index),e).trim();
    }
    private int inteiro(Row row,int index,DataFormatter f,FormulaEvaluator e,int padrao) {
        try {
            Cell cell=row == null ? null : row.getCell(index);
            if (cell == null) return padrao;
            if (cell.getCellType() == CellType.FORMULA) e.evaluateFormulaCell(cell);
            if (cell.getCellType() == CellType.NUMERIC) return (int)Math.round(cell.getNumericCellValue());
            String s=texto(row,index,f,e).replace(".","").replace(",","."); return (int)Double.parseDouble(s);
        }
        catch(Exception ex) { return padrao; }
    }
    private LocalDateTime data(Cell cell,FormulaEvaluator eval) {
        if(cell==null) return null;
        try {
            CellType type=cell.getCellType()==CellType.FORMULA?eval.evaluateFormulaCell(cell):cell.getCellType();
            if(type==CellType.NUMERIC && DateUtil.isCellDateFormatted(cell)) return cell.getLocalDateTimeCellValue();
            if(type==CellType.NUMERIC) return DateUtil.getJavaDate(cell.getNumericCellValue()).toInstant().atZone(ZoneId.systemDefault()).toLocalDateTime();
            String value=cell.getStringCellValue().trim(); if(value.isBlank()) return null;
            return LocalDate.parse(value).atStartOfDay();
        } catch(Exception ex) { return null; }
    }
}
