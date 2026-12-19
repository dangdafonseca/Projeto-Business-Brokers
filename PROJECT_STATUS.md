# Business Brokers Brasil (BBB) — Memória Mestre, Arquitetura & Status do Projeto

**Última atualização:** 2026-12-19  
**Repositório Central:** `dangdafonseca/Projeto-Business-Brokers`  
**Workspace Local:** `C:\Users\danil\OneDrive\Área de Trabalho\business-brokers\Projeto-Business-Brokers-git`  
**Ambiente Web / Hostinger:** `https://www.businessbrokers.com.br/testes/` (sincronizado via `main`; validar sempre com `Ctrl + F5`)  
**Instância Supabase:** `eabubgdkmrgbwxiaktfo` (`public.contratos_documentos`, `public.agent_logs`, `public.profiles`, `public.contract_drafts`, `public.cockpit_usuarios`)  
**Integração D4Sign:** API v1 (`secure.d4sign.com.br`) | Cofre BBB: `01a2581f-3951-7f1a-8712-95b5f597f85e` | Pasta Testes: `01a25a6e-ed52-77f4-936a-cfae584f72e1`  
**Workflow n8n:** `CONSIGLIERE — Orquestrador Central (Business Brokers)` (evoluído de `v2.5` para `v2.8`)

---

## 1. Modelo de Negócio, Pilares e Proposta de Valor
- **Posicionamento:** Boutique digital de M&A **100% AI-Native com supervisão humana (*Human-in-the-Loop*)** (`www.businessbrokers.com.br`), focada em democratizar e acelerar compra, venda e capitalização de PMEs com receita a partir de **R$ 1 milhão/ano** que têm dificuldade de acesso a grandes boutiques.
- **Velocidade e Esteiras Automatizadas:** Pré-diagnóstico imediato, diagnóstico/valuation/CIM com celeridade (metas registradas: redução de ~30 dias para <48h / diagnóstico de próximos passos em 24h) e preparação da empresa para venda em até **90 dias**, com automação por agentes (envio de documentação, OCR/análise, normalização de EBITDA, valuation, planos de ação, checklists, NDA/D4Sign, Data Room, teaser/CIM, matchmaking, LOI/SPA).
- **Pilares de Atuação:**
  1. **Sell-Side (Vender Negócio):** Preparação integral para venda (normalização de demonstrativos/EBITDA/SDE, laudo de Valuation, Teaser Cego, Memorando de Informações/CIM, NDAs, Virtual Data Room/VDR e suporte até o Closing).
  2. **Buy-Side (Comprar Negócio):** Originação qualificada via IA Matchmaking (cruzamento de teses — setor, região, ticket máximo — com empresas auditadas, *Alignment Score*, acesso sigiloso a Teasers e *Red Flag Reports*).
  3. **Investimento Tokenizado (Capital de Aceleração Pré-M&A):** Captação fracionada via ativos reais tokenizados (RWA) estruturados sob **SCP** (Sociedade em Conta de Participação) e **Instrução CVM 88**, permitindo expansão de receita sem diluição imediata no CapTable antes da venda definitiva.
  4. **Parceiros Técnicos (CRC e OAB):** Homologação contábil/fiscal, revisão jurídica, assinatura de documentos e apoio ao fechamento.

---

## 2. Arquitetura da Plataforma, Jornada e Controles *Human-in-the-Loop*
- **Stack & Segurança:** SPA em React + Tailwind CSS (com evoluções modulares/fatiadas), Supabase para autenticação, persistência e isolamento via **RLS** (*Row Level Security*), conformidade **LGPD**, validação algorítmica de CPF/CNPJ, autopreenchimento de endereço via ViaCEP e identidade visual boutique M&A (incluindo grafismos SVG vetorizados em Base64, como `.container-grafismo` e pilares).
- **Área Pública (Pré-Login):** Home institucional, módulo Sell-Side com Simulador Interativo de Valuation & Success Fee e Gerador de Infomemo (CIM) & Teaser Cego, módulo Buy-Side (IA Matchmaking + Vitrine Privada de Teasers Cegos), VDR & *Red Flag Report* (pastas `01. Financeiro & DRE`, `02. Jurídico & Trabalhista`, `03. Tributário & Fiscal`, `04. Societário & Governança`; classificações `Conforme`, `Yellow Flag`, `Red Flag`; mitigação via *Escrow Account* e *Non-Compete*), Blog em Markdown, página de Segurança/LGPD/RLS e adesão de Parceiros.
- **Jornada Logada Sell-Side:**
  - **Cabeçalho Fixo (*Sticky*):** Breadcrumb, status do perfil, Razão Social, CNPJ e progresso da Etapa 1 (`0%` a `100%`).
  - **Passo 1 — Sobre o Negócio (5 etapas de 20% + Simulador):** Cadastro (com travamento após gravação no Supabase), Histórico (500 a 3.000 caracteres), Imagens (mínimo 5 e máximo 20 fotos), Produto/Serviço e NDA (desbloqueado após Cadastro, Histórico e Imagens; foro Caxias do Sul/RS no NDA e ICP-Brasil no Mandato/Passo 4).
  - **Passo 2 — Checklist de Documentação & VDR (100% no Passo 1):** 6 documentos obrigatórios (DREs Consolidadas, Balancetes Analíticos, Extratos Bancários PJ, Certidões Negativas/CNDs, Contrato Social e Relação de Colaboradores) com triagem de tipologia/CNPJ.
- **Pontos *Human-in-the-Loop*:** Curadoria rápida (~3 a 5 min) por Advisor da BBB ao atingir 100% no Passo 1 (Histórico e imagens) antes da auditoria contábil, além de homologação por contadores (CRC), advogados (OAB) e Advisors no fechamento.

---

## 3. Governança Oficial dos 9 Agentes e Regras Permanentes
- **Privacidade de Personas:** Os nomes humanos (`OHANA`, `ERICO`, `RAFAELA`, `AUGUSTO`, `JOAQUIM`, `MARIS`, `CONSIGLIERE`, `NORMAN`, `VANESSA`) são **estritamente internos** (Administração, CRM interno, `public.agent_logs` e n8n). É proibido exibi-los nas interfaces públicas ou logadas de Sell-Side, Buy-Side, Investidor ou Parceiro.
- **GitHub & n8n:** Nunca alterar direto na `main` em trabalho novo; usar branch de trabalho com Título e Descrição padronizados de PR. Toda versão salva/publicada no n8n deve ter Título e Descrição padronizados.
- **Prefixos no n8n:** Agentes com `[NOME]` em caixa alta e persistência com `[SUPABASE]`.
- **Padrão de PDFs:** `{projeto}_{tipo_de_documento}_{versao}_{YYYYMMDD}.pdf` (data sem barras).
- **Engenharia e Fatiamento:** Isolamento antes de refatorações profundas; ordem de carregamento determinística; execução via servidor HTTP local (`http://localhost:8080/...`) ou `/testes/` (`Ctrl + F5`); backup obrigatório em `testes/backup_split/` antes de cortes; limpeza de `.bak_*` e branches mescladas.

| Identificador | Nome Interno | Título / Papel Oficial | Escopo / Etapa Principal |
| :--- | :--- | :--- | :--- |
| `ohana` | **OHANA** | Comercial, Onboarding & Curadoria | Fase 0 (Inbound) e Fase 1 (Passo 1: Cadastro, Histórico, Imagens, Produto/Serviço) |
| `erico` | **ERICO** | Contábil & Controladoria | Fases 1 e 2 (Passo 2: Auditoria de DRE, Balancete, Extratos PJ, CNDs e Reforma Tributária) |
| `rafaela` | **RAFAELA** | Copywriter - Teaser Cego & Infomemo | Fase 3 (Teaser PPTX -> PDF, SWOT com pré-diagnóstico conciliado e CIM/Infomemo) |
| `augusto` | **AUGUSTO** | Administrativo & Financeiro | Administração BBB (`escopo = administracao_bbb`: Contas a Pagar/Receber, Conciliação e Fechamento) |
| `joaquim` | **JOAQUIM** | Jurídico, Compliance, LGPD & Gestão de Contratos | Fase 0 (LGPD), Fase 1 (NDA D4Sign), Fase 4 (Mandato ICP-Brasil) e Fase 5 (LOI/SPA) |
| `maris` | **MARIS** | Matchmaker & Inteligência Buy-Side | Fase 5 (Vitrine Privada, Match Score e Abordagem Anônima pós-gate Sell-Side) |
| `consigliere` | **CONSIGLIERE** | Conselheiro de M&A & Deal Closing / VDR | Orquestrador Central (n8n) e Fase 5 (VDR, Due Diligence, Q&A, LOI/SPA e Cenário Alternativo) |
| `norman` | **NORMAN** | Normalização de EBITDA | Fase 2 (Ponte EBITDA Reportado -> EBITDA Normalizado e Quality of Earnings - QoE) |
| `vanessa` | **VANESSA** | Valuation & Modelagem Financeira | Fase 3 (Cenário Atual vs. Modelagem Ideal, FCD, Múltiplos e Valor Patrimonial) |

---

## 4. Estrutura Atual de Arquivos e Fatiamento em Andamento
- **Raiz:** `index.html`, `index.html.bak_pre_split`, `mapear_index.ps1`, `assets/css/index.css`, `PROJECT_STATUS.md`
- **Pasta `testes/`:**
  - `cockpit.html` (fatiado: caiu de **3.722** para **674 linhas**)
  - `index.html` (pendente de mapeamento e fatiamento)
  - `Resumo do Projeto 1.md` e `TODO.md` (referências consolidadas aqui)
  - `backup_split/cockpit.html.20261216_104615.bak`
  - `assets/css/cockpit.css` (35.875 bytes)
  - `assets/js/cockpit/`: `01-core.js` (55.506 bytes), `02-admin-bbb-fix.js` (3.881 bytes), `03-tabs-logout-fix.js` (989 bytes), `04-turnstile-fallback.js` (3.728 bytes), `05-subtabs-deck-fix.js` (2.728 bytes), `06-tail-patch.js` (1.734 bytes)

---

## 5. Backlog da Semana 1 (16/12/2026 a 22/12/2026 — 42h / 6h por dia)
- **Dia 1 • Qua 16/12 (Concluído):** Layout e estabilização do `cockpit.html` (`syncWorkspaceVisibilityBySelect`, `ensureSubTabsDeckVisible`, timer de 800 ms), teste da Mesa Multiagente (foco `CONSIGLIERE` / Rota 5) no projeto *Alojar 1* (*Habyt by CM Soluções em Alojamentos Ltda*) e persistência em `profiles.curadoria_handoff` e `public.agent_logs`.
- **Dia 2 • Qui 17/12 (Concluído):** Validação E2E em `/testes/` (`index.html` + `cockpit.html` + D4Sign / `d4sign-nda` / gate do Simulador de Valuation) e alternância `PROJETOS` / `ADMINISTRAÇÃO BBB`.
- **Dia 3 • Sex 18/12 (Em andamento / Pendências registradas):** Refatoração modular do `cockpit.html`, limpeza de `.bak_*` e branches mescladas, responsividade e centralização.
- **Dia 4 • Sáb 19/12 (Em andamento):** Conferência das Rotas 1 e 2 no n8n (`CONSIGLIERE v2.7`/`v2.8`), captura de `body?.record?.id` nos nós `[SUPABASE]` e gravação em `public.agent_logs` (Execução #32 validada).
- **Dia 5 • Dom 20/12:** Conferência das Rotas 3, 4 e 5 no n8n, padronização via Switch central e verificação de não vazamento de nomes internos.
- **Dia 6 • Seg 21/12:** Esteira completa Sell-Side no projeto *Alojar 1* e teste multi-lead em `#supabaseLeadSelect` + `fn_normalizar_dados_cadastrais`.
- **Dia 7 • Ter 22/12:** Execução do Eval Set de referência BBB e fechamento da Semana 1 / planejamento da Semana 2.

### Itens de Referência do Harness (`TODO.md` Consolidado)
- **Concluídos:** Configuração do repositório, `.gitignore`, proteção de `main` e constituição do agente em `.clinerules`.
- **Em andamento / Próximos:** Arquivos de estado (`TODO.md`, `plan.json`), tabelas `agent_memory` e `agent_logs` com RLS, `harness_runner.py` (truncamento Head/Tail e *Circuit Breaker*), MCPs (Supabase/GitHub) + *Self-Healing*, GitHub Actions (`verify.yml`), bloqueio de exclusão em massa no Supabase e view `vw_agent_performance`.

---

## 6. Log Cronológico de Avanços
- **Até 03/12/2026:** Estrutura do harness (`flake8`, `pytest`), agentes iniciais (`OHANA`, `JOAQUIM`, `ERICO` com base contábil/tributária/ANBIMA/Reforma Tributária 2026–2033) e rotas em `tools/cockpit_bridge.py` (`PR #3` e `PR #4`).
- **04/12/2026:** Responsividade (`index.html` e `cockpit.html`), abertura do Cockpit em nova janela, centralização de containers, título *"Acessar seu Dashboard pessoal"* e diagnóstico inicial de corrida em `signUp` + `upsert` no Supabase (`profiles`).
- **05/12/2026 a 07/12/2026:** Rotas D4Sign em `tools/joaquim_bridge_routes.py`, gate do Simulador de Valuation (`assinado_d4sign`), padrão de nomes de PDFs (`feat/padrao-nome-pdf-d4sign`, commit `4562efb`) e instalação do `cloudflared`.
- **10/12/2026:** Edge Function `supabase/functions/d4sign-nda/index.ts` (`PRs #31–#34`), padronização dos 9 agentes em `testes/meu-agente-harness/` (`VERÔNICA` -> `VANESSA`, commit `50bc60b` / main `6dc9f9e`), estrutura de `public.agent_logs` e padronização da Rota 1 no n8n (`v1.2.0`).
- **11/12/2026 a 12/12/2026:** Ajustes em `cockpit.html` (login/Turnstile, alternância `PROJETOS` e `ADMINISTRAÇÃO BBB`, template literals do Módulo Augusto, `#supabaseLeadSelect`, `btnLiberarVersaoDefinitiva`) e correção de JSX no `index.html` para compilação limpa no Babel.
- **14/12/2026:** Rota 5 (*VDR, Due Diligence & LOI/SPA*) no n8n (`v2.5`), função SQL `public.fn_normalizar_dados_cadastrais()` e triggers no Supabase, e integração do botão *"Acionar Consigliere"* no Cockpit (`PR #43`, merge na `main` em `ce83357`).
- **15/12/2026:** `PR #60` (Turnstile fallback, merge `54170e6`), `PR #61` (filtro de credenciais administrativas no `#supabaseLeadSelect`, merge `3b6d633`) e `PR #62` (restauração do deck de sub-abas `#projetoSubTabsBar` e Mesa Multiagente com 8 agentes, merge `002ff01`).
- **16/12/2026:** Início da Semana 1, backup de `testes/cockpit.html` em `testes/backup_split/cockpit.html.20261216_104615.bak` e extração para `testes/assets/css/cockpit.css` e `testes/assets/js/cockpit/01..06-*.js` (redução de 3.722 para 674 linhas).
- **17/12/2026:** Merge consolidado de `PROJECT_STATUS.md`, `Resumo do Projeto 1.md` e `TODO.md` no `PROJECT_STATUS.md` mestre.
- **17/12/2026:** Validado carregamento HTTP 200 via servidor local (`http://localhost:8080`) para `index.html` (CSS, scripts finais e `01..08-*.jsx`) e `cockpit.html` (`cockpit.css` e `01..06-*.js`); pendente apenas confirmação visual/Console (F12) e ajustes do backlog.
- **17/12/2026:** Guarda de segurança em `renderCockpitTurnstile` dentro de `enterLogin` (`testes/assets/js/cockpit/01-core.js`) mesclada na `main` (`cf5e40d..7a478cc`) e branch local `fix/cockpit-render-turnstile-guard` removida.
- **17/12/2026:** Proteção adicional em `window.renderCockpitTurnstile` dentro de `enterLogin` (`testes/assets/js/cockpit/01-core.js`) mesclada na `main` (`7a478cc..92a47c0`) e branch local `fix/cockpit-enterlogin-turnstile-safe` removida.
- **17/12/2026 (Fechamento do Dia 2):** Smoke test E2E concluído em `/testes/`. Fluxo NDA/D4Sign ajustado (alerta + bloqueio de botão e checkbox), `ReferenceError` de `renderCockpitTurnstile` corrigido no `cockpit.html`, domínios `PROJETOS SELL-SIDE` e `ADMINISTRAÇÃO BBB` validados e Rota 5 enviada ao Consigliere com sucesso no projeto *Alojar 1* (Release Gate 5/6).
- **19/12/2026:** Consolidação da Seção 7 (Princípios de Engenharia, IA e Desenvolvimento Profissional — Diretrizes do Engenheiro Chefe) e sincronização com o backup do Google Drive.

### Pendências Registradas — Dia 3 (Refatoração Modular do `cockpit.html`)
- [ ] **Limpeza de arquivos e branches:** verificar/remover eventuais arquivos temporários (`.bak_*`) e branches antigas já mescladas.
- [ ] **Responsividade e centralização:** testar login/onboarding e sub-abas do `cockpit.html` em diferentes viewports (desktop menor, tablet e mobile).
- [ ] **Auditoria de módulos:** confirmar ausência de listeners duplicados ou estilos inline conflitantes entre `01-core.js`..`06-tail-patch.js` e `cockpit.css`.
- [ ] **404 menores no `index.html`:** corrigir `favicon.ico` e `assets/logo_bbb.png` quando retornarmos ao frontend.

---

## Histórico Consolidado — Atualização 17/12/2026

### Dia 2 — Smoke Test E2E & UX do NDA/D4Sign (Concluído)
- **Modularização & Turnstile:** `index.html` e `cockpit.html` modularizados e mesclados na `main`; regressão `renderCockpitTurnstile` corrigida.
- **Fluxo NDA/D4Sign (`03-sellside-dashboard.jsx`):** estado ajustado para `pendente_d4sign` (sem marcar assinado prematuramente) e checkbox de declaração travado (`disabled`) junto com o botão na sessão (branch `fix/nda-checkbox-lock-with-d4sign`, commit `9a25b46`, mesclada em `82ce528..b8164a3` e removida).
- **Cockpit & Mesa Multiagente:** login validado com `danilo@businessbrokers.com.br` (`cockpit_usuarios`, Supabase: Online (2 leads)), domínios `PROJETOS SELL-SIDE` e `ADMINISTRAÇÃO BBB` confirmados e disparo da Rota 5 enviado ao Consigliere com sucesso no projeto *Alojar 1* (*Habyt by CM Soluções em Alojamentos Ltda*, Release Gate: Pendente (5/6), Eventos logados: 6).

### Dia 3 — Pendências Registradas (Para Retorno Posterior)
- [ ] **Limpeza de arquivos e branches:** verificar/remover eventuais arquivos temporários (`.bak_*`) e branches antigas já mescladas.
- [ ] **Responsividade e centralização:** testar login/onboarding e sub-abas do `cockpit.html` em diferentes viewports (desktop menor, tablet e mobile).
- [ ] **Auditoria de módulos:** confirmar ausência de listeners duplicados ou estilos inline conflitantes entre `01-core.js`..`06-tail-patch.js` e `cockpit.css`.
- [ ] **404 menores no `index.html`:** corrigir `favicon.ico` e `assets/logo_bbb.png` quando retornarmos ao frontend.

### Dia 4 — Auditoria n8n (CONSIGLIERE — Orquestrador Central)
- **Execução #32 (Dec 17, 13:34:20):** confirmada como disparo real da `rota_5` (`cockpit_mesa_multiagente`, `profile_id`: `16b86d17-1853-4f0f-a810-7dc82daf4462`, *Alojar 1*).
- **Rota 1 — Triagem Sell-Side & NDA (v2.7):** auditados `[SUPABASE] Gravar Contrato` (`contratos_documentos`) (padronização de `status_documento` como `pendente_d4sign` e ampliação do fallback de `user_id` sem depender de UUID hardcoded) e `public.agent_logs` (fallback de `body?.profile_id` em `session_id` e `target_resource`).
- **Rota 2 — Callback D4Sign & Liberação do Data Room (v2.8):** auditados `[JOAQUIM] Atualizar Contrato Assinado (D4Sign)` (remoção de Field 5 / `d4sign_enviado_em` para preservar o timestamp original de envio da Rota 1) e `[SUPABASE] Liberar Data Room (profiles)` (recomendado fallback em cascata para `id`).

### Backup no Google Drive
- **Documento:** `Backup Conversa Business Brokers — Projeto Completo (até 17/12/2026)`

---

## 7. Princípios de Engenharia, IA e Desenvolvimento Profissional (Diretrizes do Engenheiro Chefe)
- **Papel e Governança:** Engenheiro Chefe do projeto **Business Brokers Brasil (BBB)** e Tutor Profissional de Danilo Gonçalves da Fonseca; modelo estrito *Human-in-the-Loop*, auditoria contra fontes primárias e rastreabilidade em `public.agent_logs`.
- **Síntese de *Competente o Suficiente* (Fabio Akita, ed. 2026):**
  - Realismo técnico sobre LLMs (pesos congelados, sem aprendizado na conversa e sem oráculo interno de verdade).
  - Memória como artefato externo e verificável (contexto é efêmero; documentação, ADRs e logs são a fonte; anotações são pistas a conferir).
  - Harness e orquestração (modelo + harness + ferramentas + laço de execução; desconfiar de "sucesso" aparente sem auditoria).
  - Combate à sicofancia e alucinação (perguntas neutras, fontes primárias, zero vs. `null`, data/hora explícita, validação cruzada).
  - Engenharia além do demo (90%: refatoração contínua, TDD/CI, testes com dados reais, idempotência, *circuit breakers*, prevenção de *race conditions* e falhas silenciosas).
  - Especificação em 4 partes (o que quero, como fazer, o que não quero, como saber que deu certo) e senioridade por medição, leitura de código e revisão crítica.
- **Fonte Externa (Elad Gil — X/Twitter):** Link `https://x.com/eladgil/status/2133665154470683001?s=48` indisponível para leitura direta por bloqueio/opt-out da plataforma. Espaço reservado para colar e consolidar os pontos do post.
- **Checklist Prático BBB:**
  - [ ] Cockpit: tratamento determinístico de erros, auditoria de eventos da Mesa Multiagente e validação prévia de payload.
  - [ ] Supabase: evitar UUIDs hardcoded em produção e validar enums de `status_documento`.
  - [ ] Segurança, RLS & LGPD: auditar políticas em `contratos_documentos`, `profiles` e `cockpit_usuarios`.
  - [ ] D4Sign: idempotência em callbacks e preservação de timestamps originais de envio.
  - [ ] n8n CONSIGLIERE (Rotas 1 a 5): fallbacks em cascata (`body?.record?.id`, `body?.profile_id`), telemetria em `public.agent_logs` e *circuit breakers*.