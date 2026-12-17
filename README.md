# 📋 Mission App - Especificação de Requisitos

Este repositório centraliza a documentação de especificação de requisitos funcionais e não funcionais para o **Mission App**, uma plataforma dedicada a conscientizar igrejas e apoiar o trabalho missionário ao redor do mundo.

O documento principal está disponível no site publicado em [Mission App Requirements List](https://mission-app-requirements-list.vercel.app/), que inclui o detalhamento completo de cada requisito, fluxos de uso e mockups visuais integrados (localizados na pasta `public/img/`).

---

## 🔗 Links Úteis do Projeto

*   **Repositório no GitHub:** [MissionAppFaithTech](https://github.com/MissionAppFaithTech)
*   **Design no Figma:** [Telas e Componentes](https://www.figma.com/design/uMAwJPYKaEoN7ScjAmgZ6O/Mission-app?node-id=902-4740&t=mX8OgGJCVgXsPr0h-0)
*   **Futuras Funcionalidades do MissionApp:** [Documento com futuros passos e funcionalidades](https://docs.google.com/document/d/1xejaufVDE1g66fMUhLj_naYY2KtVON6-CCy_s6yEc1Y/edit?tab=t.0#heading=h.c22xkczclznq)

---

## 🛠️ Como Visualizar a Especificação

1. Acesse o site publicado em [Mission App Requirements List](https://mission-app-requirements-list.vercel.app/) em qualquer navegador moderno.
2. Use o **sumário lateral**, a coluna **"Nesta seção"**, a **busca** (<kbd>Ctrl</kbd> + <kbd>K</kbd> ou <kbd>/</kbd>, procura no texto completo) e o botão **"Voltar ao topo"**.
3. Todo subitem tem link próprio (ex.: `#rf-21-4-5`); o endereço antigo no GitHub Pages redireciona para o novo mantendo a âncora.

---

## 💻 Desenvolvimento

App **Next.js 16 + React 19 + TypeScript**, com **MUI 9** e os mesmos tokens visuais do [MissionAppFrontend](https://github.com/MissionAppFaithTech/MissionAppFrontend) (tema claro e escuro).

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # testes unitários (carregador do conteúdo e busca)
pnpm test:e2e     # testes no navegador (Playwright + axe)
pnpm typecheck
pnpm build
```

Cada push na `main` publica na Vercel; cada PR ganha uma prévia.

### ✍️ Como editar um requisito

O texto fica em Markdown, um arquivo por requisito:

- `content/rf/NN.md` — Requisitos Funcionais (RF 1–25)
- `content/nf/NN.md` — Requisitos Não Funcionais (NF 1–6)

Cada arquivo começa com `number` e `title`; os subitens são títulos numerados (`## 21.4 Personas`, `### 21.4.5 Página da Persona`). O número do título gera o código (RF 21.4.5) e a âncora (`#rf-21-4-5`). Citações no texto como "RF 13.8", "NF 1.5" ou "Requisito 18.4" viram links automaticamente — e **o build falha se a citação apontar para um requisito que não existe**. Imagens ficam em `public/img/`.

---

## 🧭 Estrutura do Projeto

```text
MissionAppRequirementsList/
|-- content/              # requisitos em Markdown (rf/, nf/)
|-- public/img/           # mockups
|-- src/
|   |-- app/              # layout e página única
|   |-- components/       # shell, busca, títulos, figuras
|   |-- lib/              # carregador do conteúdo, âncoras, busca, Markdown
|   `-- theme/            # tema copiado do MissionAppFrontend
|-- e2e/                  # testes Playwright
|-- pages-redirect/       # página que o GitHub Pages serve para redirecionar à Vercel
`-- .github/workflows/    # CI e redirecionamento do GitHub Pages
```

---

## 📊 Cópia do Sumário de Requisitos

Abaixo está a cópia consolidada do sumário apresentado no documento de requisitos.

### 📌 Requisitos Funcionais (RF)

1.  **Autenticação e Acesso** (Login, redefinição de senha, aprovação de cadastro de missionário e regras de acesso).
2.  **Cadastro de Apoiador** (Autocadastro e vinculação opcional a uma comunidade de fé).
3.  **Cadastro de Missionário** (Solicitação de cadastro com dados ministeriais).
4.  **Papéis e Privilégios do Missionário** (Visualização e edição do próprio perfil, projetos e postagens).
5.  **Papéis e Privilégios do Apoiador** (Seguir missionários, curtir postagens e visualizar projetos/doações).
6.  **Barra de Navegação (NavBar)** (Menu de navegação e busca rápida global).
7.  **Busca e Filtragem** (Pesquisa de missionários e projetos por nome, localização ou tag).
8.  **Postagens** (Criação, edição e exclusão de posts com texto, imagens e vídeos).
9.  **Projetos de Impacto** (Criação e gerenciamento de projetos com metas e status).
10. **Perfil do Missionário** (Visão pública do perfil ministerial e cabeçalho editável).
11. **Perfil do Apoiador** (Visão do perfil com aba Explorar; o feed fica na Página Inicial).
12. **Área de Doações** (Configuração de meios de doação pelo missionário e fluxos de contribuição externa).
13. **Campanhas de Divulgação** (Cadastro de campanhas Default e da Igreja Perseguida, página própria, Página de Campanhas com Campanha em Destaque e agência parceira opcional).
14. **Seção (ou Aba) de Projetos de Impacto** (Aba de descoberta de novos projetos, priorizando os projetos em campanha).
15. **Configurações de Conta** (Atualização de dados cadastrais, e-mail, senha e dados eclesiásticos sem restrição de prazo).
16. **Sistema de Denúncias** (Fluxo de denúncias de posts, projetos ou perfis impróprios).
17. **Administração do Sistema** (Gerenciamento global de aprovações, denúncias e provisionamento de administradores).
18. **Painel Administrativo** (Layout obrigatório do mockup, Visão Geral com indicadores, usuários, conteúdos, mobilizações, Igreja Perseguida, moderação, configurações e histórico de alterações).
19. **Histórico de Campanhas** (Registro textual e consulta do histórico de campanhas e projetos associados).
20. **Papéis e Privilégios do Avaliador** (Funções administrativas no painel atribuídas a usuários comuns ou missionários).
21. **Campanhas da Igreja Perseguida e Personas** (Vínculo obrigatório com agência parceira verificada, personas anonimizadas em cards empilhados com página própria, retirada emergencial e expurgo).
22. **Conteúdos** (Entidade central para artigos, vídeos, materiais, eventos, treinamentos, cartas, relatórios e pedidos de oração).
23. **Área da Igreja Perseguida** (Área dedicada com conteúdos classificados e campanhas da Igreja Perseguida).
24. **Página Inicial Administrável** (Tela de entrada após o login e pelo botão "Conhecer a plataforma"; seções configuráveis e feed fixo no final).
25. **Agências Missionárias e Organizações** (Organizações sem login e status de Agência Parceira Verificada).

### 🔒 Requisitos Não Funcionais (RNF)

*   **1. Segurança (NF 1)**
    *   1.1 Criptografia de Dados Sensíveis
    *   1.2 Conformidade com a LGPD
    *   1.3 Proteção contra Ataques de Força Bruta
    *   1.4 Comunicação Segura (HTTPS)
    *   1.5 Proteção de Identidades da Igreja Perseguida
*   **2. Desempenho (NF 2)**
    *   2.1 Otimização de Imagens
    *   2.2 Tempo de Carregamento
    *   2.3 Paginação e Lazy Loading
    *   2.4 Caching de Alto Volume
    *   2.5 Escalabilidade
*   **3. Usabilidade (NF 3)**
    *   3.1 Feedback Visual do Sistema
*   **4. Manutenibilidade (NF 4)**
    *   4.1 Arquitetura Evolutiva
    *   4.2 Documentação da API
    *   4.3 Monitoramento de Erros
    *   4.4 Alertas de Erro
    *   4.5 Traçabilidade – LGPD
*   **5. Confiabilidade (NF 5)**
    *   5.1 Disponibilidade – Uptime
    *   5.2 Integridade Transacional – Atomicidade
    *   5.3 Integridade de E-mails
*   **6. Portabilidade (NF 6)**
    *   6.1 Responsividade Móvel
