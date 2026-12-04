package br.com.autoinject.aps.script;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.File;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class PopularCarteiraJulho2026 {

    static final String URL = "jdbc:mysql://localhost:3306/autoinject_aps2?"
            + "createDatabaseIfNotExist=true&characterEncoding=UTF-8&useUnicode=true";
    static final String USER = "root";
    static final String PASS = "Senai@403";

    public static void main(String[] args) throws Exception {
        File json = localizarJson();
        System.out.println("Payload: " + json.getAbsolutePath());

        ObjectMapper om = new ObjectMapper();
        JsonNode raiz = om.readTree(json);

        List<JsonNode> clientes = lista(raiz, "clientes");
        List<JsonNode> maquinas = lista(raiz, "maquinas");
        List<JsonNode> moldes = lista(raiz, "moldes");
        List<JsonNode> produtos = lista(raiz, "produtos");
        String clientePadrao = raiz.has("cliente_padrao_produto")
                ? raiz.get("cliente_padrao_produto").asText() : "35";

        try (Connection conn = DriverManager.getConnection(URL, USER, PASS)) {
            conn.setAutoCommit(false);
            garantirEsquema(conn);

            int[] cli = upsertClientes(conn, clientes);
            int[] maq = upsertMaquinas(conn, maquinas);
            int[] mol = upsertMoldes(conn, moldes);

            Long idClientePadrao = buscarIdClientePorCodigo(conn, clientePadrao);
            if (idClientePadrao == null) {
                throw new IllegalStateException("Cliente padrao " + clientePadrao + " nao encontrado.");
            }
            int[] prod = upsertProdutos(conn, produtos, idClientePadrao);

            conn.commit();

            System.out.println("\n=== RESUMO DA POPULACAO (CARTEIRA JULHO 2026) ===");
            System.out.printf("Clientes   : inseridos=%-3d atualizados=%-3d total=%-4d%n", cli[0], cli[1], contar(conn, "clientes"));
            System.out.printf("Maquinas   : inseridos=%-3d atualizados=%-3d total=%-4d%n", maq[0], maq[1], contar(conn, "maquinas"));
            System.out.printf("Moldes     : inseridos=%-3d atualizados=%-3d total=%-4d%n", mol[0], mol[1], contar(conn, "moldes"));
            System.out.printf("Produtos   : inseridos=%-3d atualizados=%-3d total=%-4d%n", prod[0], prod[1], contar(conn, "produtos"));
            System.out.println("=================================================");
            System.out.println("Script executado com sucesso (idempotente).");
        }
    }

    private static List<JsonNode> lista(JsonNode raiz, String nome) {
        JsonNode no = raiz.get(nome);
        List<JsonNode> out = new ArrayList<>();
        if (no != null && no.isArray()) {
            for (JsonNode e : no) out.add(e);
        }
        return out;
    }

    private static File localizarJson() {
        File[] candidatos = {
                new File("data/carteira_julho_2026.json"),
                new File(new File("").getAbsolutePath(), "data/carteira_julho_2026.json"),
                new File(new File("").getAbsolutePath(), "autoIngect-BACK/data/carteira_julho_2026.json")
        };
        File dir = new File("").getAbsoluteFile();
        for (int i = 0; i < 3 && dir != null; i++) {
            candidatos = new File[]{
                    new File(dir, "data/carteira_julho_2026.json"),
                    new File(dir, "autoIngect-BACK/data/carteira_julho_2026.json")
            };
            for (File c : candidatos) if (c.exists()) return c;
            dir = dir.getParentFile();
        }
        throw new IllegalStateException("Arquivo data/carteira_julho_2026.json nao encontrado.");
    }

    /* ------------------------------------------------------------------ */
    /* Esquema                                                            */
    /* ------------------------------------------------------------------ */

    private static void garantirEsquema(Connection conn) throws SQLException {
        String[] cria = {
            "CREATE TABLE IF NOT EXISTS clientes (" +
            "  id BIGINT NOT NULL AUTO_INCREMENT," +
            "  codigo VARCHAR(20) NOT NULL UNIQUE," +
            "  razao_social VARCHAR(150) NOT NULL," +
            "  nome_fantasia VARCHAR(150)," +
            "  cnpj VARCHAR(18)," +
            "  cidade VARCHAR(100)," +
            "  estado VARCHAR(2)," +
            "  ativo TINYINT(1) NOT NULL DEFAULT 1," +
            "  created_at DATETIME NOT NULL," +
            "  updated_at DATETIME," +
            "  PRIMARY KEY (id)" +
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
            "CREATE TABLE IF NOT EXISTS maquinas (" +
            "  id BIGINT NOT NULL AUTO_INCREMENT," +
            "  codigo VARCHAR(20) NOT NULL UNIQUE," +
            "  nome VARCHAR(150) NOT NULL," +
            "  setor VARCHAR(100) NOT NULL," +
            "  tonelagem DOUBLE NOT NULL," +
            "  capacidade DOUBLE NOT NULL," +
            "  situacao VARCHAR(20) NOT NULL," +
            "  maquina_fixa TINYINT(1) NOT NULL DEFAULT 1," +
            "  quantidade_trocadores INT," +
            "  ativo TINYINT(1) NOT NULL DEFAULT 1," +
            "  created_at DATETIME NOT NULL," +
            "  updated_at DATETIME," +
            "  PRIMARY KEY (id)" +
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
            "CREATE TABLE IF NOT EXISTS moldes (" +
            "  id BIGINT NOT NULL AUTO_INCREMENT," +
            "  codigo VARCHAR(20) NOT NULL UNIQUE," +
            "  descricao VARCHAR(150) NOT NULL," +
            "  cavidades_padrao INT NOT NULL," +
            "  situacao VARCHAR(20) NOT NULL," +
            "  ativo TINYINT(1) NOT NULL DEFAULT 1," +
            "  created_at DATETIME NOT NULL," +
            "  updated_at DATETIME," +
            "  PRIMARY KEY (id)" +
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
            "CREATE TABLE IF NOT EXISTS produtos (" +
            "  id BIGINT NOT NULL AUTO_INCREMENT," +
            "  codigo VARCHAR(20) NOT NULL UNIQUE," +
            "  descricao VARCHAR(150) NOT NULL," +
            "  unidade_medida VARCHAR(10)," +
            "  montado TINYINT(1) NOT NULL DEFAULT 0," +
            "  ativo TINYINT(1) NOT NULL DEFAULT 1," +
            "  cliente_id BIGINT NOT NULL," +
            "  created_at DATETIME NOT NULL," +
            "  updated_at DATETIME," +
            "  PRIMARY KEY (id)," +
            "  CONSTRAINT fk_produto_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id)" +
            ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
        };
        try (Statement st = conn.createStatement()) {
            for (String sql : cria) st.execute(sql);
        }
        // Coluna nova necessaria para maquinas (idempotente)
        boolean tem = false;
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(
                     "SELECT COUNT(*) AS c FROM information_schema.COLUMNS " +
                     "WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='maquinas' AND COLUMN_NAME='quantidade_trocadores'")) {
            if (rs.next()) tem = rs.getInt("c") > 0;
        }
        if (!tem) {
            try (Statement st = conn.createStatement()) {
                st.execute("ALTER TABLE maquinas ADD COLUMN quantidade_trocadores INT NULL AFTER maquina_fixa");
            }
        }
    }

    /* ------------------------------------------------------------------ */
    /* Upserts (checagem por chave única = codigo)                        */
    /* ------------------------------------------------------------------ */

    private static int[] upsertClientes(Connection conn, List<JsonNode> rows) throws SQLException {
        int inseridos = 0, atualizados = 0;
        String sel = "SELECT id FROM clientes WHERE codigo=?";
        String upd = "UPDATE clientes SET razao_social=?, nome_fantasia=?, updated_at=NOW() WHERE id=?";
        String ins = "INSERT INTO clientes (codigo, razao_social, nome_fantasia, ativo, created_at, updated_at) " +
                     "VALUES (?, ?, ?, TRUE, NOW(), NOW())";
        try (PreparedStatement psSel = conn.prepareStatement(sel);
             PreparedStatement psUpd = conn.prepareStatement(upd);
             PreparedStatement psIns = conn.prepareStatement(ins)) {
            for (JsonNode r : rows) {
                String codigo = texto(r, "codigo");
                String razao = texto(r, "razao_social");
                psSel.setString(1, codigo);
                try (ResultSet rs = psSel.executeQuery()) {
                    if (rs.next()) {
                        psUpd.setString(1, razao);
                        psUpd.setString(2, razao);
                        psUpd.setLong(3, rs.getLong("id"));
                        psUpd.executeUpdate();
                        atualizados++;
                    } else {
                        psIns.setString(1, codigo);
                        psIns.setString(2, razao);
                        psIns.setString(3, razao);
                        psIns.executeUpdate();
                        inseridos++;
                    }
                }
            }
        }
        return new int[]{inseridos, atualizados};
    }

    private static int[] upsertMaquinas(Connection conn, List<JsonNode> rows) throws SQLException {
        int inseridos = 0, atualizados = 0;
        String sel = "SELECT id FROM maquinas WHERE codigo=?";
        String upd = "UPDATE maquinas SET nome=?, setor=?, tonelagem=?, capacidade=?, situacao=?, " +
                     "maquina_fixa=?, quantidade_trocadores=?, updated_at=NOW() WHERE id=?";
        String ins = "INSERT INTO maquinas (codigo, nome, setor, tonelagem, capacidade, situacao, " +
                     "maquina_fixa, quantidade_trocadores, ativo, created_at, updated_at) " +
                     "VALUES (?, ?, 'INJECAO', 0, 0, 'LIBERADA', ?, ?, TRUE, NOW(), NOW())";
        try (PreparedStatement psSel = conn.prepareStatement(sel);
             PreparedStatement psUpd = conn.prepareStatement(upd);
             PreparedStatement psIns = conn.prepareStatement(ins)) {
            for (JsonNode r : rows) {
                String codigo = texto(r, "codigo");
                int troc = r.has("quantidade_trocadores") ? r.get("quantidade_trocadores").asInt() : 1;
                boolean fixa = r.has("fixa") ? r.get("fixa").asBoolean() : false;
                String nome = "Injetora " + codigo;
                psSel.setString(1, codigo);
                try (ResultSet rs = psSel.executeQuery()) {
                    if (rs.next()) {
                        psUpd.setString(1, nome);
                        psUpd.setString(2, "INJECAO");
                        psUpd.setDouble(3, 0);
                        psUpd.setDouble(4, 0);
                        psUpd.setString(5, "LIBERADA");
                        psUpd.setBoolean(6, fixa);
                        psUpd.setInt(7, troc);
                        psUpd.setLong(8, rs.getLong("id"));
                        psUpd.executeUpdate();
                        atualizados++;
                    } else {
                        psIns.setString(1, codigo);
                        psIns.setString(2, nome);
                        psIns.setBoolean(3, fixa);
                        psIns.setInt(4, troc);
                        psIns.executeUpdate();
                        inseridos++;
                    }
                }
            }
        }
        return new int[]{inseridos, atualizados};
    }

    private static int[] upsertMoldes(Connection conn, List<JsonNode> rows) throws SQLException {
        int inseridos = 0, atualizados = 0;
        String sel = "SELECT id FROM moldes WHERE codigo=?";
        String upd = "UPDATE moldes SET descricao=?, updated_at=NOW() WHERE id=?";
        String ins = "INSERT INTO moldes (codigo, descricao, cavidades_padrao, situacao, ativo, created_at, updated_at) " +
                     "VALUES (?, ?, 1, 'DISPONIVEL', TRUE, NOW(), NOW())";
        try (PreparedStatement psSel = conn.prepareStatement(sel);
             PreparedStatement psUpd = conn.prepareStatement(upd);
             PreparedStatement psIns = conn.prepareStatement(ins)) {
            for (JsonNode r : rows) {
                String codigo = asTexto(r);
                psSel.setString(1, codigo);
                try (ResultSet rs = psSel.executeQuery()) {
                    if (rs.next()) {
                        psUpd.setString(1, "Molde " + codigo);
                        psUpd.setLong(2, rs.getLong("id"));
                        psUpd.executeUpdate();
                        atualizados++;
                    } else {
                        psIns.setString(1, codigo);
                        psIns.setString(2, "Molde " + codigo);
                        psIns.executeUpdate();
                        inseridos++;
                    }
                }
            }
        }
        return new int[]{inseridos, atualizados};
    }

    private static int[] upsertProdutos(Connection conn, List<JsonNode> rows, Long clienteId) throws SQLException {
        int inseridos = 0, atualizados = 0;
        String sel = "SELECT id FROM produtos WHERE codigo=?";
        String upd = "UPDATE produtos SET descricao=?, unidade_medida=NULL, montado=?, ativo=TRUE, cliente_id=?, updated_at=NOW() WHERE id=?";
        String ins = "INSERT INTO produtos (codigo, descricao, unidade_medida, montado, ativo, cliente_id, created_at, updated_at) " +
                     "VALUES (?, ?, NULL, ?, TRUE, ?, NOW(), NOW())";
        try (PreparedStatement psSel = conn.prepareStatement(sel);
             PreparedStatement psUpd = conn.prepareStatement(upd);
             PreparedStatement psIns = conn.prepareStatement(ins)) {
            for (JsonNode r : rows) {
                String codigo = texto(r, "codigo");
                String descricao = texto(r, "descricao");
                boolean montado = descricao.toUpperCase().contains("MONTADO");
                psSel.setString(1, codigo);
                try (ResultSet rs = psSel.executeQuery()) {
                    if (rs.next()) {
                        psUpd.setString(1, descricao);
                        psUpd.setBoolean(2, montado);
                        psUpd.setLong(3, clienteId);
                        psUpd.setLong(4, rs.getLong("id"));
                        psUpd.executeUpdate();
                        atualizados++;
                    } else {
                        psIns.setString(1, codigo);
                        psIns.setString(2, descricao);
                        psIns.setBoolean(3, montado);
                        psIns.setLong(4, clienteId);
                        psIns.executeUpdate();
                        inseridos++;
                    }
                }
            }
        }
        return new int[]{inseridos, atualizados};
    }

    private static Long buscarIdClientePorCodigo(Connection conn, String codigo) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement("SELECT id FROM clientes WHERE codigo=? LIMIT 1")) {
            ps.setString(1, codigo);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getLong("id") : null;
            }
        }
    }

    private static int contar(Connection conn, String tabela) throws SQLException {
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SELECT COUNT(*) AS c FROM " + tabela)) {
            rs.next();
            return rs.getInt("c");
        }
    }

    private static String texto(JsonNode r, String campo) {
        if (!r.has(campo)) return "";
        JsonNode n = r.get(campo);
        return n == null || n.isNull() ? "" : n.asText();
    }

    private static String asTexto(JsonNode n) {
        return n == null || n.isNull() ? "" : n.asText();
    }
}
