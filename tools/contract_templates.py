"""Biblioteca de modelos contratuais de classe mundial da Business Brokers."""

from typing import Any, Dict, List


CONTRACT_TEMPLATES: Dict[str, Dict[str, Any]] = {
    "NDA_CONFIDENCIALIDADE": {
        "titulo": "ACORDO DE CONFIDENCIALIDADE, SIGILO E NÃO CIRCUNVENÇÃO (NDA)",
        "etapa_fluxo": "passo_1_nda",
        "exige_icp_brasil": False,
        "campos_variaveis": [
            {"chave": "PARTE_REVELADORA_RAZAO", "rotulo": "Razão Social da Parte Reveladora", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Empresa Alvo Ltda."},  # noqa: E501
            {"chave": "PARTE_REVELADORA_CNPJ", "rotulo": "CNPJ da Parte Reveladora", "tipo_dado": "cnpj_cpf", "obrigatorio": True, "exemplo": "12.345.678/0001-90"},  # noqa: E501
            {"chave": "PARTE_REVELADORA_ENDERECO", "rotulo": "Endereço da Parte Reveladora", "tipo_dado": "endereco", "obrigatorio": True, "exemplo": "Av. Afonso Pena, 1500, Belo Horizonte/MG"},  # noqa: E501
            {"chave": "PARTE_REVELADORA_REPRESENTANTE", "rotulo": "Representante Legal Reveladora", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "João da Silva"},  # noqa: E501
            {"chave": "PARTE_RECEPTORA_RAZAO", "rotulo": "Razão Social / Nome da Parte Receptora", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Investidor Capital Participações S.A."},  # noqa: E501
            {"chave": "PARTE_RECEPTORA_DOC", "rotulo": "CNPJ/CPF da Parte Receptora", "tipo_dado": "cnpj_cpf", "obrigatorio": True, "exemplo": "98.765.432/0001-10"},  # noqa: E501
            {"chave": "PARTE_RECEPTORA_ENDERECO", "rotulo": "Endereço da Parte Receptora", "tipo_dado": "endereco", "obrigatorio": True, "exemplo": "Av. Faria Lima, 3000, São Paulo/SP"},  # noqa: E501
            {"chave": "PARTE_RECEPTORA_REPRESENTANTE", "rotulo": "Representante Legal Receptora", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Maria Oliveira"},  # noqa: E501
            {"chave": "PRAZO_SIGILO_ANOS", "rotulo": "Prazo de Vigência do Sigilo (anos)", "tipo_dado": "inteiro", "obrigatorio": True, "exemplo": "5"},  # noqa: E501
            {"chave": "MULTA_PENAL_VALOR", "rotulo": "Valor da Multa Compensatória (R$)", "tipo_dado": "moeda", "obrigatorio": True, "exemplo": "R$ 250.000,00"},  # noqa: E501
            {"chave": "FORO_CIDADE_UF", "rotulo": "Foro de Eleição (Cidade/UF)", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Belo Horizonte/MG"},  # noqa: E501
            {"chave": "DATA_EXTENSO", "rotulo": "Data de Celebração por Extenso", "tipo_dado": "data", "obrigatorio": True, "exemplo": "03 de dezembro de 2026"},  # noqa: E501
        ],
        "conteudo_markdown": """# ACORDO DE CONFIDENCIALIDADE, SIGILO E NÃO CIRCUNVENÇÃO (NDA)

Pelo presente instrumento particular, pautado nos princípios da probidade e da boa-fé objetiva (art. 422 do Código Civil):  # noqa: E501

**1. PARTE REVELADORA:** **{{PARTE_REVELADORA_RAZAO}}**, pessoa jurídica de direito privado inscrita no CNPJ sob o nº **{{PARTE_REVELADORA_CNPJ}}**, com sede em {{PARTE_REVELADORA_ENDERECO}}, neste ato representada por **{{PARTE_REVELADORA_REPRESENTANTE}}**;  # noqa: E501

**2. PARTE RECEPTORA:** **{{PARTE_RECEPTORA_RAZAO}}**, inscrita no CPF/CNPJ sob o nº **{{PARTE_RECEPTORA_DOC}}**, com endereço em {{PARTE_RECEPTORA_ENDERECO}}, neste ato representada por **{{PARTE_RECEPTORA_REPRESENTANTE}}**;  # noqa: E501

**3. INTERVENIENTE ASSESSORA:** **BUSINESS BROKERS ASSESSORIA EMPRESARIAL LTDA.**, assessora financeira e intermediadora da operação em curso;  # noqa: E501

Resolvem celebrar o presente **Acordo de Confidencialidade, Sigilo e Não Circunvenção ("Acordo")**, mediante as cláusulas e condições seguintes:  # noqa: E501

## CLÁUSULA PRIMEIRA — DO OBJETO E DAS INFORMAÇÕES CONFIDENCIAIS
1.1. O presente Acordo tem por objeto estabelecer as regras de sigilo, proteção de dados e não circunvenção aplicáveis às informações compartilhadas pela Parte Reveladora e/ou pela Business Brokers à Parte Receptora com a finalidade exclusiva de avaliação de potencial operação de fusão, aquisição, investimento ou alienação de ativos ("Operação Potencial").  # noqa: E501
1.2. Consideram-se **Informações Confidenciais** todos e quaisquer dados, documentos, demonstrações financeiras, balancetes, contratos, listas de clientes e fornecedores, métricas operacionais, tecnologias, segredos de negócio, avaliações (valuations), memorandos descritivos (CIM) e a própria existência das tratativas, revelados por meio escrito, verbal, digital ou via Virtual Data Room (VDR).  # noqa: E501

## CLÁUSULA SEGUNDA — DAS OBRIGAÇÕES DE SIGILO E USO RESTRITO
2.1. A Parte Receptora obriga-se a manter as Informações Confidenciais sob absoluto sigilo, adotando padrões de segurança da informação não inferiores aos que utiliza para proteger suas próprias informações estratégicas.  # noqa: E501
2.2. O acesso às Informações Confidenciais será restrito estritamente aos administradores, empregados, auditores e assessores jurídicos ou financeiros da Parte Receptora ("Representantes") que tenham necessidade estrita de conhecê-las para avaliar a Operação Potencial e que estejam vinculados a dever de confidencialidade equivalente, respondendo a Parte Receptora solidariamente por qualquer violação praticada por seus Representantes.  # noqa: E501

## CLÁUSULA TERCEIRA — DA NÃO CIRCUNVENÇÃO E NÃO ALICIAMENTO
3.1. Durante o curso das tratativas e pelo prazo de 24 (vinte e quatro) meses contados do encerramento destas, a Parte Receptora obriga-se a não contatar direta ou indiretamente sócios, administradores, colaboradores, clientes, fornecedores ou instituições financeiras da Parte Reveladora sem a prévia e expressa autorização por escrito da Business Brokers.  # noqa: E501
3.2. Fica vedado à Parte Receptora aliciar, contratar ou incentivar o desligamento de empregados-chave ou prestadores de serviços da Parte Reveladora apresentados em decorrência da Operação Potencial.  # noqa: E501

## CLÁUSULA QUARTA — DA CONFORMIDADE COM A LGPD (LEI Nº 13.709/2018)
4.1. Caso as Informações Confidenciais contenham dados pessoais de colaboradores, clientes, sócios ou terceiros, a Parte Receptora atuará em estrita observância à Lei Geral de Proteção de Dados (Lei nº 13.709/2018), tratando tais dados exclusivamente para a finalidade de auditoria e avaliação da Operação Potencial.  # noqa: E501
4.2. Encerradas as tratativas sem a concretização do negócio, ou mediante simples solicitação escrita da Parte Reveladora ou da Business Brokers, a Parte Receptora deverá, no prazo máximo de 5 (cinco) dias úteis, devolver ou eliminar permanentemente todos os documentos, cópias e registros digitais contendo Informações Confidenciais e dados pessoais, fornecendo termo formal de descarte seguro (art. 16 da LGPD).  # noqa: E501

## CLÁUSULA QUINTA — DAS EXCEÇÕES AO SIGILO
5.1. Não serão consideradas confidenciais as informações que: (a) já forem de domínio público na data da revelação sem culpa da Parte Receptora; (b) já estiverem legitimamente na posse da Parte Receptora antes do recebimento; ou (c) precisarem ser divulgadas por força de lei ou ordem judicial, hipótese em que a Parte Receptora deverá notificar previamente a Parte Reveladora para que esta possa requerer medida protetiva cabível.  # noqa: E501

## CLÁUSULA SEXTA — DA VIGÊNCIA E DAS PENALIDADES
6.1. As obrigações de confidencialidade previstas neste instrumento permanecerão em vigor pelo prazo de **{{PRAZO_SIGILO_ANOS}} anos** contados da data de sua assinatura, independentemente da concretização ou não da Operação Potencial.  # noqa: E501
6.2. O descumprimento de qualquer obrigação aqui assumida sujeitará a parte infratora ao pagamento de multa compensatória não exclusiva no valor de **{{MULTA_PENAL_VALOR}}**, sem prejuízo da reparação integral das perdas e danos suplementares comprovados (art. 416, parágrafo único, do Código Civil) e da adoção de tutela específica inibitória.  # noqa: E501

## CLÁUSULA SÉTIMA — DA ASSINATURA ELETRÔNICA E DO FORO
7.1. As Partes reconhecem expressamente a validade, autenticidade e integridade deste instrumento assinado eletronicamente por meio da plataforma **D4Sign** (art. 10, § 2º, da MP nº 2.200-2/2001 e Lei nº 14.063/2020), constituindo título executivo extrajudicial nos termos do art. 784, § 4º, do Código de Processo Civil.  # noqa: E501
7.2. Fica eleito o foro da Comarca de **{{FORO_CIDADE_UF}}** para dirimir quaisquer controvérsias oriundas deste Acordo, com renúncia expressa a qualquer outro, por mais privilegiado que seja.  # noqa: E501

E, por estarem justas e contratadas, assinam eletronicamente o presente Acordo.

{{FORO_CIDADE_UF}}, {{DATA_EXTENSO}}.

_______________________________________________________
**{{PARTE_REVELADORA_RAZAO}}**
Representante: {{PARTE_REVELADORA_REPRESENTANTE}}

_______________________________________________________
**{{PARTE_RECEPTORA_RAZAO}}**
Representante: {{PARTE_RECEPTORA_REPRESENTANTE}}

_______________________________________________________
**BUSINESS BROKERS ASSESSORIA EMPRESARIAL LTDA.**
Interveniente Assessora
""",
    },
    "MANDATO_INTERMEDIACAO": {
        "titulo": "CONTRATO DE INTERMEDIAÇÃO E MANDATO DE ASSESSORIA FINANCEIRA EM M&A",
        "etapa_fluxo": "etapa_4_mandato",
        "exige_icp_brasil": True,
        "campos_variaveis": [
            {"chave": "CONTRATANTE_RAZAO", "rotulo": "Razão Social da Empresa Contratante", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Indústria Alfa Ltda."},  # noqa: E501
            {"chave": "CONTRATANTE_CNPJ", "rotulo": "CNPJ da Contratante", "tipo_dado": "cnpj_cpf", "obrigatorio": True, "exemplo": "11.222.333/0001-44"},  # noqa: E501
            {"chave": "CONTRATANTE_ENDERECO", "rotulo": "Endereço da Sede da Contratante", "tipo_dado": "endereco", "obrigatorio": True, "exemplo": "Rua da Bahia, 1000, Belo Horizonte/MG"},  # noqa: E501
            {"chave": "SOCIO_ADMINISTRADOR_NOME", "rotulo": "Nome do Sócio Administrador (QSA)", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Carlos Eduardo Mendes"},  # noqa: E501
            {"chave": "SOCIO_ADMINISTRADOR_CPF", "rotulo": "CPF do Sócio Administrador", "tipo_dado": "cnpj_cpf", "obrigatorio": True, "exemplo": "123.456.789-00"},  # noqa: E501
            {"chave": "REGIME_EXCLUSIVIDADE", "rotulo": "Regime do Mandato (Exclusivo / Sem Exclusividade com Registro)", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Exclusivo"},  # noqa: E501
            {"chave": "PRAZO_MANDATO_MESES", "rotulo": "Prazo de Vigência do Mandato (meses)", "tipo_dado": "inteiro", "obrigatorio": True, "exemplo": "12"},  # noqa: E501
            {"chave": "TAIL_PERIOD_MESES", "rotulo": "Prazo de Proteção Pós-Mandato / Tail Period (meses)", "tipo_dado": "inteiro", "obrigatorio": True, "exemplo": "18"},  # noqa: E501
            {"chave": "RETAINER_FEE_VALOR", "rotulo": "Honorários Mensais / Retainer Fee (R$)", "tipo_dado": "moeda", "obrigatorio": True, "exemplo": "R$ 4.500,00"},  # noqa: E501
            {"chave": "SUCCESS_FEE_PERCENTUAL", "rotulo": "Percentual de Success Fee (%)", "tipo_dado": "percentual", "obrigatorio": True, "exemplo": "6,0%"},  # noqa: E501
            {"chave": "SUCCESS_FEE_MINIMO", "rotulo": "Success Fee Mínimo Garantido (R$)", "tipo_dado": "moeda", "obrigatorio": True, "exemplo": "R$ 150.000,00"},  # noqa: E501
            {"chave": "FORO_CIDADE_UF", "rotulo": "Foro de Eleição (Cidade/UF)", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Belo Horizonte/MG"},  # noqa: E501
            {"chave": "DATA_EXTENSO", "rotulo": "Data de Celebração por Extenso", "tipo_dado": "data", "obrigatorio": True, "exemplo": "03 de dezembro de 2026"},  # noqa: E501
        ],
        "conteudo_markdown": """# CONTRATO DE INTERMEDIAÇÃO E MANDATO DE ASSESSORIA FINANCEIRA EM M&A

Pelo presente instrumento particular, regido pelos arts. 422 e 722 a 729 do Código Civil Brasileiro e pelos princípios da boa-fé objetiva e transparência negocial:  # noqa: E501

**1. CONTRATANTE (VENDEDORA):** **{{CONTRATANTE_RAZAO}}**, pessoa jurídica de direito privado inscrita no CNPJ sob o nº **{{CONTRATANTE_CNPJ}}**, com sede em {{CONTRATANTE_ENDERECO}}, neste ato devidamente representada na forma de seu Contrato Social consolidado por seu Sócio Administrador **{{SOCIO_ADMINISTRADOR_NOME}}**, inscrito no CPF sob o nº **{{SOCIO_ADMINISTRADOR_CPF}}**;  # noqa: E501

**2. CONTRATADA (ASSESSORA):** **BUSINESS BROKERS ASSESSORIA EMPRESARIAL LTDA.**, doravante denominada simplesmente **BUSINESS BROKERS**;  # noqa: E501

Resolvem celebrar o presente **Contrato de Intermediação e Mandato de Assessoria Financeira em M&A ("Mandato")**, mediante as cláusulas e condições a seguir estipuladas:  # noqa: E501

## CLÁUSULA PRIMEIRA — DO OBJETO E ESCOPO DA ASSESSORIA
1.1. A Contratante outorga à Business Brokers mandato em regime **{{REGIME_EXCLUSIVIDADE}}** para prestação de serviços especializados de assessoria financeira e intermediação estratégica visando à alienação total ou parcial de participação societária, trespasse de estabelecimento empresarial, fusão ou captação de investidor estratégico/financeiro ("Transação").  # noqa: E501
1.2. O escopo técnico compreende: (a) diagnóstico econômico-financeiro e modelagem de valuation referencial; (b) elaboração do Teaser Cego (anonimizado) e do Memorando de Informações Confidenciais (CIM/Infomemo); (c) mapeamento, abordagem e qualificação de potenciais investidores e compradores mediante assinatura prévia de NDA; (d) coordenação do Virtual Data Room (VDR); e (e) assessoramento nas negociações da Carta de Intenções (LOI) e fechamento contratual (Closing).  # noqa: E501

## CLÁUSULA SEGUNDA — DA REMUNERAÇÃO (RETAINER FEE E SUCCESS FEE COM CRÉDITO DE 50%)
2.1. **Honorários Mensais (Retainer Fee):** Pelos trabalhos técnicos contínuos de estruturação do CIM, valuation e qualificação ativa de compradores, a Contratante pagará à Business Brokers honorários mensais fixos no valor de **{{RETAINER_FEE_VALOR}}**, vencíveis todo dia 10 de cada mês durante a vigência do Mandato.  # noqa: E501
2.2. **Honorários de Êxito (Success Fee):** Concretizada a Transação, a Contratante pagará à Business Brokers remuneração de êxito correspondente a **{{SUCCESS_FEE_PERCENTUAL}}** incidente sobre o Valor Total da Transação (*Enterprise Value*, abrangendo valores pagos à vista, parcelas a prazo, *earn-out*, bens dados em pagamento e dívidas financeiras assumidas pelo comprador), observado o valor mínimo de **{{SUCCESS_FEE_MINIMO}}**.  # noqa: E501
2.3. **Abatimento de 50% do Retainer Fee:** Fica expressamente pactuado que **50% (cinquenta por cento)** da soma total dos Honorários Mensais (*Retainer Fee*) efetivamente pagos pela Contratante durante a vigência deste Mandato serão **abatidos a título de crédito** do valor final devido de *Success Fee* no ato do *Closing*.  # noqa: E501
2.4. O *Success Fee* tornar-se-á exigível na data da assinatura do Contrato Definitivo de Compra e Venda ou instrumento equivalente, devendo ser liquidado proporcionalmente ao cronograma de recebimento da Contratante, garantindo-se o pagamento integral da parcela incidente sobre o sinal/entrada no ato do *Closing*.  # noqa: E501

## CLÁUSULA TERCEIRA — DA VIGÊNCIA E DO PRAZO DE PROTEÇÃO (TAIL PERIOD)
3.1. O presente Mandato vigorará pelo prazo de **{{PRAZO_MANDATO_MESES}} meses**, contados da data de sua assinatura eletrônica, prorrogável mediante termo aditivo.  # noqa: E501
3.2. **Cláusula de Proteção (Tail Period):** Caso a Contratante, seus sócios ou sociedades coligadas celebrem qualquer Transação com comprador ou investidor apresentado, prospectado ou registrado pela Business Brokers durante a vigência deste Mandato no prazo de até **{{TAIL_PERIOD_MESES}} meses** subsequentes ao seu término ou rescisão (art. 727 do Código Civil), permanecerá integralmente devido o *Success Fee* pactuado na Cláusula Segunda.  # noqa: E501

## CLÁUSULA QUARTA — DAS OBRIGAÇÕES DAS PARTES E VERACIDADE DAS INFORMAÇÕES
4.1. A Contratante compromete-se a fornecer documentos contábeis, fiscais, societários e operacionais fidedignos e atualizados, assumindo integral responsabilidade civil e penal pela veracidade e completude dos dados disponibilizados, isentando a Business Brokers de responsabilidade por contingências ou passivos ocultos não revelados.  # noqa: E501
4.2. A Business Brokers compromete-se a atuar com diligência profissional, preservar o anonimato da Contratante na fase inicial (Teaser Cego) e somente liberar informações identificáveis após assinatura formal de NDA pelo interessado qualificado.  # noqa: E501

## CLÁUSULA QUINTA — DA PROTEÇÃO DE DADOS (LGPD) E SIGILO RECÍPROCO
5.1. Ambas as Partes obrigam-se a cumprir integralmente a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), garantindo que o tratamento de dados pessoais no curso da estruturação do Data Room ocorra sob base legal adequada, com minimização de dados e eliminação segura ao final da operação.  # noqa: E501

## CLÁUSULA SEXTA — DA ASSINATURA QUALIFICADA ICP-BRASIL E DO FORO
6.1. As Partes declaram e reconhecem que este Mandato será formalizado mediante **Assinatura Eletrônica Qualificada com Certificado Digital ICP-Brasil (e-CPF / e-CNPJ)** na plataforma **D4Sign**, nos termos do art. 10, § 1º, da MP nº 2.200-2/2001 e da Lei nº 14.063/2020, possuindo plena força de título executivo extrajudicial (art. 784, § 4º, do CPC).  # noqa: E501
6.2. Fica eleito o foro da Comarca de **{{FORO_CIDADE_UF}}** para dirimir quaisquer litígios decorrentes deste instrumento.  # noqa: E501

E, por estarem justas e acordadas, firmam digitalmente o presente Mandato.

{{FORO_CIDADE_UF}}, {{DATA_EXTENSO}}.

_______________________________________________________
**{{CONTRATANTE_RAZAO}}**
Sócio Administrador: {{SOCIO_ADMINISTRADOR_NOME}} (CPF: {{SOCIO_ADMINISTRADOR_CPF}})

_______________________________________________________
**BUSINESS BROKERS ASSESSORIA EMPRESARIAL LTDA.**
Diretoria Executiva
""",
    },
    "LOI_CARTA_INTENCOES": {
        "titulo": "CARTA DE INTENÇÕES E PROPOSTA DE AQUISIÇÃO (LOI / MOU)",
        "etapa_fluxo": "negociacao_loi",
        "exige_icp_brasil": True,
        "campos_variaveis": [
            {"chave": "PROPONENTE_RAZAO", "rotulo": "Razão Social do Comprador Proponente", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Grupo Horizonte Participações S.A."},  # noqa: E501
            {"chave": "PROPONENTE_CNPJ", "rotulo": "CNPJ do Proponente", "tipo_dado": "cnpj_cpf", "obrigatorio": True, "exemplo": "44.555.666/0001-77"},  # noqa: E501
            {"chave": "VENDEDORA_RAZAO", "rotulo": "Razão Social da Empresa Alvo / Vendedora", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Indústria Alfa Ltda."},  # noqa: E501
            {"chave": "VENDEDORA_CNPJ", "rotulo": "CNPJ da Empresa Alvo", "tipo_dado": "cnpj_cpf", "obrigatorio": True, "exemplo": "11.222.333/0001-44"},  # noqa: E501
            {"chave": "ENTERPRISE_VALUE", "rotulo": "Valuation / Preço Indicativo Total (R$)", "tipo_dado": "moeda", "obrigatorio": True, "exemplo": "R$ 8.500.000,00"},  # noqa: E501
            {"chave": "FORMA_PAGAMENTO_RESUMO", "rotulo": "Estrutura de Pagamento Proposta", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "60% à vista no Closing, 25% em 24 parcelas mensais corrigidas pelo CDI e 15% retidos em Escrow Account por 36 meses"},  # noqa: E501
            {"chave": "PRAZO_DUE_DILIGENCE_DIAS", "rotulo": "Prazo da Due Diligence e Exclusividade (dias)", "tipo_dado": "inteiro", "obrigatorio": True, "exemplo": "60"},  # noqa: E501
            {"chave": "FORO_CIDADE_UF", "rotulo": "Foro de Eleição (Cidade/UF)", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Belo Horizonte/MG"},  # noqa: E501
            {"chave": "DATA_EXTENSO", "rotulo": "Data de Emissão por Extenso", "tipo_dado": "data", "obrigatorio": True, "exemplo": "03 de dezembro de 2026"},  # noqa: E501
        ],
        "conteudo_markdown": """# CARTA DE INTENÇÕES E PROPOSTA DE AQUISIÇÃO (LOI / MOU)

**À {{VENDEDORA_RAZAO}}** (CNPJ: {{VENDEDORA_CNPJ}})
Com interveniência de **BUSINESS BROKERS ASSESSORIA EMPRESARIAL LTDA.**

Prezados Senhores,

Pautada pelo princípio da boa-fé objetiva (art. 422 do Código Civil), **{{PROPONENTE_RAZAO}}**, pessoa jurídica inscrita no CNPJ sob o nº **{{PROPONENTE_CNPJ}}** ("Proponente"), apresenta os termos e premissas para a aquisição de 100% das quotas representativas do capital social da **{{VENDEDORA_RAZAO}}** ("Sociedade Alvo").  # noqa: E501

## 1. PREÇO INDICATIVO E ESTRUTURA DE PAGAMENTO (NÃO VINCULANTE)
1.1. Com base nas informações financeiras preliminares apresentadas, a Proponente atribui à Sociedade Alvo um *Enterprise Value* (livre de caixa e dívidas — *Cash-Free, Debt-Free*) de **{{ENTERPRISE_VALUE}}**.  # noqa: E501
1.2. **Forma de Pagamento:** {{FORMA_PAGAMENTO_RESUMO}}.
1.3. O preço final estará sujeito a ajuste usual de Capital de Giro Líquido (*Working Capital*) e Dívida Líquida na data do fechamento (*Closing*), bem como à conclusão satisfatória da auditoria legal, contábil, fiscal e trabalhista (*Due Diligence*).  # noqa: E501

## 2. DUE DILIGENCE E EXCLUSIVIDADE — CLÁUSULA NO-SHOP (VINCULANTE)
2.1. A partir da assinatura desta Carta de Intenções, a Sociedade Alvo concederá à Proponente e seus auditores acesso amplo ao Virtual Data Room pelo prazo de **{{PRAZO_DUE_DILIGENCE_DIAS}} dias corridos** para realização da *Due Diligence* confirmatória.  # noqa: E501
2.2. **Exclusividade Vinculante:** Durante o prazo acima estipulado, a Sociedade Alvo e seus sócios obrigam-se a não solicitar, negociar, aceitar propostas ou celebrar acordos com terceiros visando à alienação da empresa ou de seus ativos relevantes, sob pena de ressarcimento integral das despesas comprovadas de auditoria incorridas pela Proponente.  # noqa: E501

## 3. CONDIÇÕES PRECEDENTES AO CLOSING (NÃO VINCULANTE)
3.1. A celebração do Contrato Definitivo de Compra e Venda de Quotas (CCVQ/SPA) dependerá de: (a) ausência de passivos ocultos materiais não divulgados; (b) inexistência de Efeito Adverso Relevante (*Material Adverse Change*) nos negócios da Sociedade Alvo; e (c) pactuação de cláusulas padrão de Declarações e Garantias, Indenização e Não Concorrência por 5 (cinco) anos (art. 1.147 do Código Civil).  # noqa: E501

## 4. NATUREZA JURÍDICA, SIGILO, LGPD E ASSINATURA DIGITAL (VINCULANTE)
4.1. Exceto pelas disposições expressamente indicadas como **Vinculantes** (Cláusulas 2 e 4, além do NDA anteriormente firmado que permanece em pleno vigor, inclusive quanto às obrigações da LGPD — Lei nº 13.709/2018), esta Carta de Intenções expressa o entendimento preliminar das Partes e não obriga à conclusão da transação.  # noqa: E501
4.2. Este instrumento é assinado eletronicamente via **D4Sign + ICP-Brasil** (Lei nº 14.063/2020), elegendo-se o foro de **{{FORO_CIDADE_UF}}**.  # noqa: E501

{{FORO_CIDADE_UF}}, {{DATA_EXTENSO}}.

_______________________________________________________
**{{PROPONENTE_RAZAO}}**

_______________________________________________________
DE ACORDO: **{{VENDEDORA_RAZAO}}**
""",
    },
    "CCVQ_COMPRA_VENDA_QUOTAS": {
        "titulo": "CONTRATO DEFINITIVO DE COMPRA E VENDA DE QUOTAS SOCIETÁRIAS (CCVQ / SPA)",
        "etapa_fluxo": "fechamento_definitivo",
        "exige_icp_brasil": True,
        "campos_variaveis": [
            {"chave": "VENDEDOR_NOME", "rotulo": "Nome/Razão Social do Vendedor", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Carlos Eduardo Mendes"},  # noqa: E501
            {"chave": "VENDEDOR_DOC", "rotulo": "CPF/CNPJ do Vendedor", "tipo_dado": "cnpj_cpf", "obrigatorio": True, "exemplo": "123.456.789-00"},  # noqa: E501
            {"chave": "COMPRADOR_RAZAO", "rotulo": "Razão Social do Comprador", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Grupo Horizonte Participações S.A."},  # noqa: E501
            {"chave": "COMPRADOR_CNPJ", "rotulo": "CNPJ do Comprador", "tipo_dado": "cnpj_cpf", "obrigatorio": True, "exemplo": "44.555.666/0001-77"},  # noqa: E501
            {"chave": "SOCIEDADE_ALVO_RAZAO", "rotulo": "Razão Social da Sociedade Alvo", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Indústria Alfa Ltda."},  # noqa: E501
            {"chave": "SOCIEDADE_ALVO_CNPJ", "rotulo": "CNPJ da Sociedade Alvo", "tipo_dado": "cnpj_cpf", "obrigatorio": True, "exemplo": "11.222.333/0001-44"},  # noqa: E501
            {"chave": "PRECO_AQUISICAO", "rotulo": "Preço Total de Aquisição (R$)", "tipo_dado": "moeda", "obrigatorio": True, "exemplo": "R$ 8.500.000,00"},  # noqa: E501
            {"chave": "VALOR_HOLDBACK_ESCROW", "rotulo": "Valor Retido em Garantia / Escrow Account (R$)", "tipo_dado": "moeda", "obrigatorio": True, "exemplo": "R$ 1.275.000,00"},  # noqa: E501
            {"chave": "PRAZO_GARANTIA_ANOS", "rotulo": "Prazo da Garantia contra Passivos Anteriores (anos)", "tipo_dado": "inteiro", "obrigatorio": True, "exemplo": "5"},  # noqa: E501
            {"chave": "FORO_CIDADE_UF", "rotulo": "Foro de Eleição (Cidade/UF)", "tipo_dado": "texto", "obrigatorio": True, "exemplo": "Belo Horizonte/MG"},  # noqa: E501
            {"chave": "DATA_EXTENSO", "rotulo": "Data de Fechamento (Closing) por Extenso", "tipo_dado": "data", "obrigatorio": True, "exemplo": "03 de dezembro de 2026"},  # noqa: E501
        ],
        "conteudo_markdown": """# CONTRATO DEFINITIVO DE COMPRA E VENDA DE QUOTAS SOCIETÁRIAS E OUTRAS AVENÇAS

Pelo presente instrumento particular, celebrado sob a égide dos arts. 422, 1.003 e 1.057 do Código Civil Brasileiro:

**1. VENDEDOR:** **{{VENDEDOR_NOME}}**, inscrito no CPF/CNPJ sob o nº **{{VENDEDOR_DOC}}**;
**2. COMPRADOR:** **{{COMPRADOR_RAZAO}}**, inscrita no CNPJ sob o nº **{{COMPRADOR_CNPJ}}**;
**3. SOCIEDADE INTERVENIENTE ANUENTE:** **{{SOCIEDADE_ALVO_RAZAO}}**, inscrita no CNPJ sob o nº **{{SOCIEDADE_ALVO_CNPJ}}**;  # noqa: E501
**4. INTERMEDIADORA:** **BUSINESS BROKERS ASSESSORIA EMPRESARIAL LTDA.**;

Resolvem celebrar o presente **Contrato Definitivo de Compra e Venda de Quotas Societárias ("Contrato")**, regido pelas cláusulas seguintes:  # noqa: E501

## CLÁUSULA PRIMEIRA — DO OBJETO
1.1. O Vendedor aliena e transfere ao Comprador, em caráter irrevogável e irretratável, livres e desembaraçadas de quaisquer ônus, penhoras, gravames ou litígios, 100% das quotas representativas do capital social da **{{SOCIEDADE_ALVO_RAZAO}}**.  # noqa: E501

## CLÁUSULA SEGUNDA — DO PREÇO E DA GARANTIA CONTRATUAL (ESCROW / HOLDBACK)
2.1. Pela aquisição das quotas, o Comprador pagará ao Vendedor o preço total de **{{PRECO_AQUISICAO}}**, deduzido do valor de **{{VALOR_HOLDBACK_ESCROW}}**, que permanecerá retido em Conta Vinculada (*Escrow Account*) pelo prazo de **{{PRAZO_GARANTIA_ANOS}} anos** como garantia líquida contra eventuais contingências tributárias (art. 133 do CTN), trabalhistas (arts. 10 e 448-A da CLT), cíveis ou ambientais cujo fato gerador seja anterior à data de fechamento (*Closing*).  # noqa: E501

## CLÁUSULA TERCEIRA — DAS DECLARAÇÕES E GARANTIAS (REPRESENTATIONS & WARRANTIES)
3.1. O Vendedor declara e garante que: (a) é legítimo e exclusivo titular das quotas alienadas; (b) as demonstrações financeiras entregues refletem com exatidão a situação patrimonial da Sociedade; (c) inexistem passivos ocultos, contingências fiscais, previdenciárias, trabalhistas ou ambientais omitidas; e (d) a Sociedade encontra-se em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).  # noqa: E501

## CLÁUSULA QUARTA — DA INDENIZAÇÃO REGRESSIVA
4.1. O Vendedor obriga-se a indenizar, defender e manter indenes o Comprador e a Sociedade por quaisquer perdas, autuações fiscais, condenações trabalhistas ou desembolsos decorrentes de atos, omissões ou fatos geradores ocorridos até a data do *Closing*, autorizada a compensação imediata contra o saldo retido na *Escrow Account*.  # noqa: E501

## CLÁUSULA QUINTA — DA NÃO CONCORRÊNCIA E NÃO ALICIAMENTO (ART. 1.147 CC)
5.1. Pelo prazo de **5 (cinco) anos** contados do *Closing*, o Vendedor obriga-se a não exercer, direta ou indiretamente, atividade empresarial concorrente à da Sociedade no território nacional, nem aliciar seus clientes ou colaboradores, sob pena de multa compensatória equivalente a 30% do Preço de Aquisição, sem prejuízo de perdas e danos.  # noqa: E501

## CLÁUSULA SEXTA — DA ASSINATURA DIGITAL ICP-BRASIL E FORO
6.1. Este Contrato é firmado mediante assinatura eletrônica qualificada **ICP-Brasil via plataforma D4Sign** (MP nº 2.200-2/2001 e Lei nº 14.063/2020), constituindo título executivo extrajudicial (art. 784, § 4º, do CPC).  # noqa: E501
6.2. Fica eleito o foro da Comarca de **{{FORO_CIDADE_UF}}** para dirimir quaisquer controvérsias oriundas deste Contrato.  # noqa: E501

{{FORO_CIDADE_UF}}, {{DATA_EXTENSO}}.

_______________________________________________________
**{{VENDEDOR_NOME}}** (Vendedor)

_______________________________________________________
**{{COMPRADOR_RAZAO}}** (Comprador)

_______________________________________________________
**{{SOCIEDADE_ALVO_RAZAO}}** (Sociedade Anuente)
""",
    },
}


def get_template_bundle(tipo_documento: str) -> Dict[str, Any]:
    """Retorna o pacote completo de template pelo identificador."""
    if tipo_documento not in CONTRACT_TEMPLATES:
        raise ValueError(f"Tipo de documento desconhecido: {tipo_documento}")
    return CONTRACT_TEMPLATES[tipo_documento]


def list_available_templates() -> List[Dict[str, str]]:
    """Lista os tipos de contratos disponíveis no acervo do Joaquim."""
    return [
        {"tipo_documento": key, "titulo": val["titulo"], "etapa_fluxo": val["etapa_fluxo"]}
        for key, val in CONTRACT_TEMPLATES.items()
    ]
