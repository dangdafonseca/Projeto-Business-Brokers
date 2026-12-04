A seguir um resumo do modelo de negócio conforme elaborado até agora. Vamos aprimorar o modelo, o site e as áreas logadas, além das documentações a serem assinadas digitalmente (smart-contracts).
Modelo de Negócio e Proposta de Valor (Business Brokers Brasil)
A Business Brokers Brasil (BBB) opera como uma boutique digital de Fusões e Aquisições (M&A) 100% AI-Native com supervisão humana (Human-in-the-Loop), focada em democratizar e acelerar operações de compra, venda e capitalização de PMEs no Brasil. O modelo combina a velocidade de agentes autônomos de Inteligência Artificial — reduzindo o ciclo de diagnóstico, Valuation e Infomemo (CIM) de cerca de 30 dias para menos de 48 horas — com a validação técnica de contadores (CRC), advogados (OAB) e Advisors M&A.
Pilares de Atuação
Sell-Side (Vender Negócio): Preparação integral da empresa para venda, incluindo normalização de demonstrativos (EBITDA/SDE), laudo de Valuation, Teaser Cego, Memorando de Informações (CIM), formalização de NDAs, Virtual Data Room (VDR) e suporte até o Closing.
Buy-Side (Comprar Negócio): Originação qualificada de oportunidades (dealflow) por meio de IA Matchmaking, cruzando teses de aquisição (setor, região e ticket máximo) com empresas auditadas para gerar um Alignment Score, acesso sigiloso a Teasers e relatórios automatizados de diligência (Red Flag Reports).
Investimento Tokenizado (Capital de Aceleração Pré-M&A): Captação de recursos fracionados via ativos reais tokenizados (RWA) estruturados sob Sociedade em Conta de Participação (SCP) e Instrução CVM 88. Permite à PME financiar expansão de faturamento sem diluição imediata no CapTable, elevando seu múltiplo de saída antes da venda definitiva.
Arquitetura da Plataforma, Seções e Fluxo do Usuário.
A aplicação está estruturada como uma Single-Page Application (SPA) em React + Tailwind CSS, integrada ao Supabase para autenticação, isolamento de dados via Row Level Security (RLS) e persistência de perfis e documentos em conformidade com a LGPD.
Área Pública (Pré-Login)
Home Institucional: Hero Banner com posicionamento AI-Native, faixa de pilares de valor (velocidade em 48h, homologação CRC/OAB e tokenização), seção Como Trabalhamos (objetivos e diferenciais) e os três cards principais de entrada (Vender Negócio, Comprar Negócio e Investimento Tokenizado).
Módulo Sell-Side & Ferramentas Interativas: Apresentação do mandato, Simulador Interativo de Valuation & Success Fee (cálculo em tempo real por setor e faturamento anual com captura de leads) e Gerador Inteligente de Infomemo (CIM) & Teaser Cego
Módulo Buy-Side & Vitrine: Sub-modos alternáveis entre a Engine de IA Matchmaking (cálculo de Match Score e sinergias) e a Vitrine Privada de Teasers Cegos.
Virtual Data Room (VDR) & Red Flag Report: Estrutura de pastas (01. Financeiro & DRE, 02. Jurídico & Trabalhista, 03. Tributário & Fiscal, 04. Societário & Governança) com classificação automática de riscos (Conforme, Yellow Flag, Red Flag) e recomendações de mitigação para o Closing (como retenção em Escrow Account e cláusulas de Non-Compete).
Conteúdo, Governança e Rodapé: Área de Blog M&A com renderização segura de artigos em Markdown, página dedicada a Segurança, LGPD & RLS, fluxo de adesão para Parceiros e modal informativo do futuro Cockpit de Gestão M&A (ambiente unificado de cooperação em tempo real entre agentes de IA e especialistas humanos).
Autenticação e Cadastro Multi-Perfil
Fluxo de login e registro segmentado em quatro perfis: Sell-Side, Buy-Side, Investidor (Tokenizado) e Parceiro (Advogado, Contador e Outros).
Validação algorítmica de CPF e CNPJ, autopreenchimento de endereço via ViaCEP, coleta de porte/faixa de faturamento, setor de atuação, inscrições fiscais e confirmação de e-mail.
Área Logada Sell-Side (Jornada em Passos)
Cabeçalho Fixo (Sticky): Breadcrumb contextual, status do perfil, Razão Social, CNPJ e medidor de progresso da Etapa 1 (0% a 100%).
Passo 1 — Sobre o Negócio (5 etapas de 20% + Simulador):
Cadastro: Dados cadastrais importados e Formulário Complementar (faturamento bruto dos últimos 3 anos fiscais dinâmicos, faturamento médio 12M, impostos, EBITDA estimado, custo fixo, passivos, número de colaboradores, folha salarial, motivo da venda e expectativa de valuation), com travamento após gravação no Supabase.
Histórico: Narrativa corporativa obrigatória entre 500 e 3.000 caracteres.
Imagens: Mosaico de até 20 fotos da operação (mínimo de 5 fotos para validação).
Produto / Serviço: Modelo de receita (recorrente, transacional ou misto) e canais comerciais.
NDA: Desbloqueado apenas após conclusão de Cadastro, Histórico e Imagens, com formalização eletrônica e geração de hash de validação.
Simulador de Valuation: Ferramenta de simulação embarcada no painel.
Passo 2 — Checklist de Documentação & VDR (Liberado ao atingir 100% no Passo 1):
Envio de 6 documentos obrigatórios (DREs Consolidadas, Balancetes Analíticos, Extratos Bancários PJ, Certidões Negativas - CNDs, Contrato Social e Relação de Colaboradores) com triagem automatizada de tipologia e recusa instantânea de arquivos inválidos.
Arquitetura dos 8 Agentes de IA e Regras de Governança
Ficou estabelecido como diretriz de produto que os nomes humanos dos agentes são de uso estritamente interno para orquestração de back-office. Na interface pública e nas mensagens ao cliente final, utilizam-se exclusivamente termos genéricos e institucionais (como Agente IA, Agente de IA Contábil ou Agente de Inteligência Artificial).
OHANA / Onboarding & Curadoria / Valida CNPJ na Receita Federal, audita a narrativa do Histórico (500–3.000 caracteres e preservação de anonimato), verifica formatos/peso do Mosaico de Imagens (mín. 5, máx. 20) e checa coerência entre equipe e folha salarial.
ERICO / Triagem Contábil / Executa OCR/parsing nos Passos 1 e 2 sobre DREs, balancetes, extratos PJ e CNDs; valida tipologia e CNPJ do arquivo, recusa documentos incorretos e concilia receita declarada com movimentação bancária.
NORMAN / Normalização de EBITDA / Mapeia despesas não operacionais/pessoais dos sócios e eventos não recorrentes na base auditada, calculando o EBITDA Ajustado/Normalizado com notas explicativas.
VERÔNICA / Valuation & Modelagem / Aplica metodologias de avaliação (Fluxo de Caixa Descontado, múltiplos setoriais e valor patrimonial) na Etapa 3 para definir o Valuation Range do negócio.
RAFAELA / Redator de Teaser & CIM / Sintetiza os dados financeiros e operacionais para gerar automaticamente o Teaser Cego (anônimo) e o Memorando de Informações (Infomemo/CIM) completo.
JOAQUIM / Jurídico, LGPD & Contratos / Registra logs de consentimento LGPD (IP/timestamp) e gerencia assinaturas em duas camadas via D4Sign/Clicksign: Assinatura Eletrônica Simples no NDA (Passo 1, foro Caxias do Sul/RS) e Certificado Digital ICP-Brasil no Mandato de Intermediação (Passo 4).
MARIS / Matchmaker Buy-Side / Cruza teses de investimento de compradores na Etapa 5, calcula o Match Score e conduz abordagens iniciais anônimas.
CONSIGLIERE / Co-Piloto M&A & Closing / Gerencia o Virtual Data Room (VDR), organiza fluxos de Due Diligence e Q&A e apoia a estruturação de LOI e SPA até o fechamento.
Pontos de Controle Humano (Human-in-the-Loop)
Curadoria do Passo 1: Ao atingir 100% no Passo 1, um Advisor da BBB realiza uma revisão rápida (3 a 5 minutos) na narrativa do Histórico e nas imagens antes da abertura da auditoria contábil.
Homologação Técnica e Fechamento: Contadores (CRC) e advogados (OAB) parceiros validam os demonstrativos normalizados e contratos, enquanto os Advisors conduzem as negociações finais.
Evolução Recente e Estado Atual do Código
Identidade Visual Boutique M&A: Substituição de imagens externas esticadas por padrões geométricos vetorizados em SVG codificado em Base64 (ondas finas com degradês radiais/elípticos em tons de cinza), aplicados no cabeçalho fixo pós-login (.container-grafismo) e na seção de Pilares de Valor da Home.
Higienização de Nomenclatura na Interface: Remoção de todas as menções públicas a nomes internos de agentes no frontend, substituindo-as por identificações genéricas de IA.
