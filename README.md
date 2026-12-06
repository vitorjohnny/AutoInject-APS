# MAKKO | AutoInject APS

<div align="center">

### INTELLIGENT PRODUCTION PLANNING

**Planejamento inteligente. Produção otimizada. Resultados reais.**

[Sobre](#-sobre-o-projeto) • [Funcionalidades](#-funcionalidades) • [Tecnologias](#-tecnologias) • [Instalação](#-instalação) • [Equipe](#-equipe)

![Java](https://img.shields.io/badge/Java-21-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.4-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-22.2.0-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Enabled-3178C6?style=flat-square&logo=typescript&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?style=flat-square&logo=mysql&logoColor=white)

</div>

---

## Sobre o projeto

O **AutoInject APS** é um sistema de Advanced Planning and Scheduling (APS) desenvolvido pela **MAKKO**, com foco na otimização do planejamento e sequenciamento da produção em indústrias de injeção de plástico.

A solução foi idealizada para transformar informações de pedidos e restrições operacionais em um planejamento de produção mais organizado, eficiente e estratégico.

Por meio da análise de dados industriais e regras de negócio, o sistema busca auxiliar o setor de Planejamento e Controle da Produção (PCP) na tomada de decisões, considerando prazos de entrega, capacidade produtiva, disponibilidade de máquinas, moldes e tempos de ciclo.

> Nosso objetivo é reduzir a complexidade do planejamento industrial, proporcionando maior controle operacional e aproveitamento dos recursos produtivos.

## O problema

Em muitas indústrias, o planejamento da produção ainda depende de planilhas, processos manuais e decisões descentralizadas.

Esse cenário pode gerar:

- **Atrasos nas entregas:** dificuldade em organizar a produção conforme os prazos dos pedidos.
- **Ociosidade de máquinas:** utilização inadequada da capacidade produtiva.
- **Conflitos operacionais:** incompatibilidade entre máquinas, moldes e processos.
- **Falta de previsibilidade:** dificuldade em identificar gargalos e antecipar problemas.
- **Retrabalho:** necessidade de reorganizar constantemente o planejamento.

O AutoInject APS surge como uma alternativa para centralizar essas informações e tornar o planejamento produtivo mais inteligente.

## A solução

O sistema recebe informações dos pedidos de produção, interpreta as restrições operacionais da indústria e utiliza esses dados para estruturar um planejamento produtivo otimizado.

O processo considera variáveis como:

| Variável | Descrição |
|---|---|
| Pedidos | Quantidade e demanda dos clientes |
| Prazos | Datas previstas para entrega |
| Máquinas | Capacidade e disponibilidade produtiva |
| Moldes | Compatibilidade com as máquinas |
| Cavidades | Capacidade de produção de cada molde |
| Ciclos | Tempo necessário para fabricação |
| Setups | Restrições de preparação e troca de ferramentas |

O resultado esperado é um cronograma de produção estruturado, que auxilia a indústria a organizar suas operações e cumprir os compromissos assumidos.

## Funcionalidades

### Planejamento de produção

- Organização dos pedidos de fabricação.
- Planejamento baseado em datas de entrega.
- Consideração de margens de segurança.
- Estruturação do cronograma produtivo.

### Otimização operacional

- Análise da capacidade das máquinas.
- Verificação de compatibilidade entre máquinas e moldes.
- Consideração dos tempos de ciclo e cavidades.
- Organização das sequências de produção.
- Consideração das janelas de setup.

### Gestão e visualização

- Centralização das informações produtivas.
- Visualização do planejamento industrial.
- Acompanhamento das informações operacionais.
- Exportação do planejamento para Excel.

### Importação de dados

O projeto contempla a integração com informações provenientes de planilhas e relatórios de sistemas ERP, permitindo utilizar dados já existentes na operação industrial.

## Fluxo operacional

O funcionamento do AutoInject APS pode ser representado pelas seguintes etapas:

```mermaid
flowchart TD
    A["Entrada de dados"] --> B["Leitura dos pedidos"]
    B --> C["Interpretação das informações"]
    C --> D["Aplicação das regras de negócio"]
    D --> E["Análise das restrições produtivas"]
    E --> F["Planejamento e sequenciamento"]
    F --> G["Cronograma de produção"]
    G --> H["Exportação para Excel"]
```

## Regras de negócio

O planejamento do AutoInject APS considera princípios operacionais específicos da indústria de injeção plástica.

### 1. Make to Order (MTO)

A produção é organizada conforme a demanda dos pedidos recebidos, considerando as quantidades solicitadas pelos clientes.

### 2. Lead Time Reverso

O planejamento considera a data de entrega como referência para determinar quando a produção precisa ser concluída.

Também pode ser aplicada uma margem de segurança para antecipar a finalização dos pedidos.

### 3. Compatibilidade de máquinas e moldes

O sistema considera as restrições de compatibilidade entre os recursos produtivos, evitando planejamentos operacionalmente inviáveis.

### 4. Capacidade produtiva

A programação considera fatores como quantidade de cavidades, tempos de ciclo e disponibilidade das máquinas.

### 5. Sequenciamento de produção

A organização das ordens de produção considera prazos, restrições operacionais e necessidades de preparação dos equipamentos.

## Tecnologias

O AutoInject APS utiliza tecnologias modernas para desenvolver uma aplicação web integrada, com separação entre frontend, backend e banco de dados.

| Tecnologia | Aplicação |
|---|---|
| Java 21 | Linguagem do backend |
| Spring Boot 3.4.4 | Framework backend |
| MySQL | Banco de dados relacional |
| Angular 22.2.0 | Desenvolvimento frontend |
| TypeScript | Linguagem do frontend |
| HTML5 | Estrutura da aplicação |
| CSS3 | Estilização da interface |

## Arquitetura

A aplicação segue uma arquitetura dividida em três componentes principais:

```mermaid
flowchart TB
    A["Frontend<br/>Angular + TypeScript"]
    B["Backend<br/>Java + Spring Boot"]
    C[("Banco de Dados<br/>MySQL")]

    A <-->|"Requisições HTTP / API"| B
    B <-->|"Persistência de dados"| C
```

- **Frontend:** responsável pela interface, interação e visualização das informações.
- **Backend:** responsável pelo processamento das informações e aplicação das regras de negócio.
- **Banco de dados:** responsável pelo armazenamento e gerenciamento dos dados da aplicação.

## Instalação

### Pré-requisitos

Antes de executar o projeto, certifique-se de possuir:

- [Java 21](https://www.oracle.com/java/technologies/downloads/)
- [Node.js](https://nodejs.org/)
- [Angular CLI](https://angular.dev/tools/cli)
- [MySQL](https://www.mysql.com/)
- [Git](https://git-scm.com/)

### 1. Clone o repositório

```bash
git clone URL_DO_REPOSITORIO
```

```bash
cd AutoInjectApsS
```

### 2. Configuração do Backend

Entre no diretório do backend e configure as credenciais de conexão com o MySQL.

Configure as propriedades do banco de dados no arquivo `application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/autoinject
spring.datasource.username=SEU_USUARIO
spring.datasource.password=SUA_SENHA
```

Execute a aplicação Spring Boot conforme a configuração do projeto.

### 3. Configuração do Frontend

Instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
ng serve
```

Acesse a aplicação pelo navegador:

```text
http://localhost:4200/
```

A aplicação será atualizada automaticamente durante o desenvolvimento.

### 4. Build de produção

Para gerar a versão de produção do frontend:

```bash
ng build
```

Os arquivos compilados serão disponibilizados no diretório `dist/`.

## Testes

Para executar os testes unitários do frontend:

```bash
ng test
```

O projeto utiliza Vitest como ferramenta de execução de testes.

## Roadmap

Evoluções planejadas para ampliar as capacidades do AutoInject APS:

- [ ] Importação automatizada de planilhas.
- [ ] Integração com sistemas ERP.
- [ ] Dashboards de indicadores industriais.
- [ ] Monitoramento de produção planejada versus realizada.
- [ ] Análise de refugos e atrasos.
- [ ] Registro de paradas de máquinas e seus motivos.
- [ ] Autenticação em duas etapas (2FA).
- [ ] Aprimoramento dos algoritmos de otimização.
- [ ] Relatórios gerenciais e indicadores de desempenho.

## Equipe

Desenvolvido pela equipe MAKKO como parte do Trabalho de Conclusão de Curso (TCC).

| Integrante | Responsabilidade |
|---|---|
| Harrison | Desenvolvedor Frontend & UX/UI |
| Vitor | Desenvolvedor Backend |
| Kauan | Engenheiro de QA & Auxiliar Frontend |
| Maysa | Scrum Master |
| Emanuelle | Redatora Técnica & Auxiliar Backend |
| Gustavo | Engenheiro de Dados |

## Sobre a MAKKO

A **MAKKO** é uma iniciativa voltada ao desenvolvimento de soluções tecnológicas para empresas e indústrias, buscando otimizar processos, reduzir custos operacionais e transformar desafios empresariais em oportunidades de inovação.

O AutoInject APS representa essa proposta por meio da tecnologia aplicada à gestão e ao planejamento industrial.

---

<div align="center">

### MAKKO TECHNOLOGY

*Transformando processos em soluções inteligentes.*

**Desenvolvido com tecnologia, planejamento e inovação.**

</div>
