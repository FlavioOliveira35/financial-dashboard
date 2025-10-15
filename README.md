_Este é um projeto de exemplo para fins didáticos e não deve ser usado para tomar decisões financeiras reais. Os dados podem ter atrasos ou imprecisões._

## Visão Geral

Este projeto é um dashboard financeiro simples e minimalista, projetado para ser uma ferramenta de aprendizado para desenvolvimento web com HTML, CSS, JavaScript e Node.js. Ele permite que um administrador adicione e remova tickers de ações e Fundos de Investimento Imobiliário (FIIs), e exibe cotações e indicadores básicos para esses ativos, buscando os dados em tempo real da API da [Brapi](https://brapi.dev/).

O foco principal foi criar uma interface limpa, moderna e responsiva, com uma estrutura de código clara e didática para facilitar o entendimento de alunos e desenvolvedores iniciantes.

## Funcionalidades

- **Painel de Administração Simples:** Adicione ou remova ativos (ações, FIIs) diretamente na interface.
- **Visualização em Tabela:** Os dados dos ativos são exibidos em um formato de tabela, similar a uma planilha.
- **Dados da API Brapi:** O backend em Node.js se conecta à API da Brapi para buscar as informações financeiras.
- **Persistência Local:** A lista de ativos é salva no `localStorage` do navegador, para que não se perca ao recarregar a página.
- **Design Minimalista e Moderno:** Interface com foco na simplicidade e usabilidade, com efeitos sutis de CSS.
- **Responsividade:** O layout se adapta a diferentes tamanhos de tela, funcionando bem em desktops e dispositivos móveis.

## Estrutura do Projeto

O projeto é dividido em duas partes principais:

```
/financial-dashboard
|-- /backend
|   |-- server.js         # Servidor Node.js com Express
|   |-- package.json      # Dependências do backend
|-- /frontend
|   |-- index.html        # Estrutura principal da página
|   |-- style.css         # Estilos da aplicação
|   |-- script.js         # Lógica do frontend e interações
|-- README.md             # Este arquivo
```

### Backend (`/backend`)

- Construído com **Node.js** e **Express**.
- Atua como um servidor web para servir os arquivos do frontend.
- Funciona como um proxy para a API da Brapi. Isso é uma prática de segurança importante para não expor chaves de API (tokens) no lado do cliente (navegador).
- Rota principal: `/api/quote/:tickers`, que recebe os tickers dos ativos e repassa a consulta para a Brapi.

### Frontend (`/frontend`)

- Desenvolvido com **HTML**, **CSS** e **JavaScript** puros (vanilla).
- **`index.html`**: Define a estrutura da página, incluindo o painel de administração e a tabela de dados.
- **`style.css`**: Contém todo o estilo visual do projeto. Utiliza Flexbox para o layout e media queries para a responsividade.
- **`script.js`**: Gerencia toda a interatividade da página:
    - Adicionar e remover ativos.
    - Salvar a lista de ativos no `localStorage`.
    - Fazer requisições para o backend (`/api/quote/...`).
    - Preencher a tabela com os dados recebidos da API.
    - Atualizar os dados automaticamente a cada 60 segundos.

## Como Executar o Projeto

Para rodar este projeto em seu ambiente local, siga os passos abaixo.

### Pré-requisitos

- [Node.js](https://nodejs.org/) instalado (que inclui o `npm`).

### Passos

1.  **Clone ou baixe este repositório** para a sua máquina.

2.  **Navegue até a pasta do backend** e instale as dependências:

    ```bash
    cd financial-dashboard/backend
    npm install
    ```

3.  **Inicie o servidor Node.js** a partir da pasta `backend`:

    ```bash
    node server.js
    ```

    Você verá a mensagem `Servidor rodando na porta 3000` no terminal.

4.  **Abra o seu navegador** e acesse a seguinte URL:

    [http://localhost:3000](http://localhost:3000)

Pronto! Agora você pode interagir com o dashboard, adicionar seus ativos e visualizar as cotações.

## Indicadores Exibidos

O dashboard exibe os seguintes indicadores para cada ativo:

- **Ativo:** O ticker do ativo (ex: `PETR4`).
- **Preço:** A cotação atual do ativo em BRL.
- **Var. Dia (%):** A variação percentual do preço no dia.
- **Vol. Neg.:** O volume de negociações do dia.
- **Cap. Mercado:** A capitalização de mercado da empresa.
- **P/L:** O índice Preço/Lucro do ativo (se disponível na API).

## Personalização e Melhorias

Este projeto foi pensado para ser um ponto de partida. Algumas ideias para expandi-lo:

- **Adicionar mais indicadores:** A API da Brapi oferece muitos outros dados. Explore a documentação e adicione novas colunas à tabela.
- **Criar um logo:** Adicione uma imagem de logo no local reservado no `header`.
- **Gráficos:** Utilize uma biblioteca como a [Chart.js](https://www.chartjs.org/) para criar gráficos de histórico de preços.
- **Sistema de Login:** Implementar um sistema de autenticação para que cada usuário tenha sua própria lista de ativos.
- **Banco de Dados:** Substituir o `localStorage` por um banco de dados (como MongoDB ou PostgreSQL) para armazenar os ativos de forma mais robusta.
- **Melhorar o design:** Adicionar mais ícones, animações e transições para enriquecer a experiência do usuário.

