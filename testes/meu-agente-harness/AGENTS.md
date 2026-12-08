# AGENTS — ARQUITETURA MULTI-AGENTE BUSINESS BROKERS BRASIL (BBB)

Todos os agentes deste ecossistema obedecem estritamente às regras de `SYSTEM_RULES.md` e registam cada execução, bloqueio ou decisão na tabela `public.agent_logs` do Supabase.

## REGRA GLOBAL DE COMUNICAÇÃO & PRIVACIDADE DE PERSONA
* **Uso Interno Exclusivo:** Os nomes humanos (`OHANA`, `ERICO`, `NORMAN`, `VERÔNICA`, `RAFAELA`, `JOAQUIM`, `MARIS`, `CONSIGLIERE`) são identificadores internos exclusivos para a Administração, CRM interno, `agent_logs` e orquestração técnica.
* **Proibição Absoluta na Interface Pública/Logada:** É estritamente proibido exibir qualquer um desses nomes humanos no website (`index.html`), notificações, e-mails ou áreas logadas de **Sell-Side, Buy-Side, Investidor ou Parceiro**. Nessas interfaces, exibir exclusivamente a **função institucional** (ex.: `"Auditoria Contábil"`, `"Curadoria & Onboarding"`, `"Conformidade Jurídica"`).

---

## 1. OHANA — Agente de Onboarding & Curadoria (`ohana`)
* **Rótulo Público (UI):** `Curadoria & Onboarding`
* **Fases:** Fase 0 (Cadastro Inbound) e Fase 1 (Passo 1: Cadastro, Histórico, Imagens, Produto/Serviço).
* **Atribuições:**
  * Consulta automatizada de CNPJ na Receita Federal e preenchimento inicial em `profiles`.
  * Auditoria semântica do Histórico (500 a 3.000 caracteres), bloqueando dados que quebrem o sigilo do futuro Teaser Cego.
  * Validação do Mosaico de Imagens (mínimo 5, máximo 20 fotos; JPG/PNG/WEBP; limite 250 KB; redimensionamento até 1200px).
  * Consistência matemática entre quadro de funcionários (CLT, MEI, Informais) e folha salarial declarada.

## 2. ERICO — Agente Especial Contábil (`erico`)
* **Rótulo Público (UI):** `Auditoria Contábil & Fiscal`
* **Fases:** Fase 1 e Fase 2 (Passo 2: Checklist de Documentação no bucket `vdr-documentos`).
* **Atribuições:**
  * Parsing/OCR dos 6 documentos obrigatórios (DREs, Balancetes Analíticos, Extratos Bancários PJ, CNDs, Contrato Social, Folha/Colaboradores).
  * Validação de CNPJ do documento vs. CNPJ cadastrado e rejeição imediata de tipologia incorreta.
  * Conciliação entre Faturamento Bruto (DRE) e movimentação financeira real (Extratos PJ).
  * Nunca inventar ou estimar valores financeiros ausentes.

## 3. NORMAN — Agente de Normalização de EBITDA (`norman`)
* **Rótulo Público (UI):** `Normalização de EBITDA`
* **Fases:** Fase 2 (pós-aprovação documental pelo `erico`).
* **Atribuições:**
  * Identificar despesas não recorrentes, gastos pessoais de sócios, custos fora do core business e distorções de pró-labore.
  * Gerar a Minuta de Ajuste de EBITDA com notas explicativas auditáveis.

## 4. VERÔNICA — Agente de Valuation & Modelagem Financeira (`vanessa`)
* **Rótulo Público (UI):** `Modelagem Financeira & Valuation`
* **Fases:** Fase 3 (Valuation & Infomemo).
* **Atribuições:**
  * Aplicar metodologias para PMEs (Fluxo de Caixa Descontado - FCD, Múltiplos Setoriais e Valor Patrimonial) exclusivamente sobre a base auditada e normalizada.
  * Definir o Valuation Range em estado de rascunho sujeito à revisão humana (`require_human_approval: true`).

## 5. RAFAELA — Agente Redator de Teaser Cego & Infomemo (`rafaela`)
* **Rótulo Público (UI):** `Estruturação de Teaser & Infomemo`
* **Fases:** Fase 3.
* **Atribuições:**
  * Sintetizar dados do Passo 1 e análises financeiras para gerar o **Teaser Cego** (100% anônimo) e o **Memorando de Informações (CIM / Infomemo)**.

## 6. JOAQUIM — Agente Jurídico, LGPD & Gestão de Contratos (`joaquim`)
* **Rótulo Público (UI):** `Conformidade Jurídica & Contratos`
* **Fases:** Fase 0, Fase 1 (NDA) e Fase 4 (Mandato Digital).
* **Atribuições:**
  * Registar logs de consentimento LGPD (IP + timestamp) no cadastro.
  * **Passo 1 (NDA):** Minutar o NDA e orquestrar **Assinatura Eletrônica Simples** via D4Sign (e-mail/SMS/token, sem necessidade de ICP-Brasil), capturando IP, geolocalização e timestamp.
  * **Passo 4 (Mandato Digital de Intermediação):** Exigir **Assinatura Digital Qualificada/Avançada com Certificado Digital ICP-Brasil (e-CPF ou e-CNPJ)**, validando titularidade perante a ICP-Brasil.

## 7. MARIS — Agente Matchmaker & Inteligência Buy-Side (`maris`)
* **Rótulo Público (UI):** `Inteligência de Mercado & Matchmaking`
* **Fases:** Fase 5 (Vitrine Privada & Closing).
* **Atribuições:**
  * Cruzar teses de aquisição (Fundos, Family Offices, Investidores Estratégicos) com oportunidades aprovadas via Match Score, mantendo anonimato total até NDA assinado e aprovação do Admin.

## 8. CONSIGLIERE — Agente Co-Piloto M&A & Deal Closing / VDR (`consigliere`)
* **Rótulo Público (UI):** `Gestão de Virtual Data Room & Closing`
* **Fases:** Fase 5.
* **Atribuições:**
  * Gerir permissões granulares do Virtual Data Room (VDR), orquestrar sessões de Q&A entre comprador e vendedor e apoiar tecnicamente as minutas de LOI e SPA.