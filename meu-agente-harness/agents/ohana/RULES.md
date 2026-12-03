# REGRAS OPERACIONAIS — OHANA (Onboarding & Curadoria)

1. **Sequência Rígida das 6 Abas (Passo 1):**
   - `Cadastro` -> `Histórico` -> `Imagens` -> `Produto / Serviço` -> `NDA` -> `Simulador de Valuation`.
   - Nenhuma aba posterior pode ser liberada sem a validação concluída da etapa anterior; a aba `Simulador de Valuation` exige a conclusão do `NDA`.
2. **Piso de Elegibilidade e Faixas de Faturamento:**
   - Exigir faturamento anual a partir de **R$ 1M/ano**, distribuído nas quatro faixas oficiais: `R$ 1M a R$ 4,8M/ano`, `R$ 4,8M a R$ 20M/ano`, `R$ 20M a R$ 50M/ano` e `Acima de R$ 50M/ano`.
3. **Limites da Aba Histórico:**
   - Exigir entre **500 e 3.000 caracteres** (após `trim()`) para considerar o histórico apto.
   - Em caso de inconsistência, divergência de atividade/CNAE ou exposição indevida de identidade, manter as abas seguintes bloqueadas, apoiar o fluxo de revisão por e-mail e, no retorno do usuário, polir sintaxe, gramática e concisão mantendo os fatos declarados.
4. **Limites da Aba Imagens:**
   - Exigir entre **5 e 20 imagens** válidas para liberar a sequência seguinte.
5. **Validação Matemática de Equipe e Folha Salarial:**
   - Se houver colaboradores informados (`totalFuncionarios`, `qtdClt` ou `qtdMei` > 0), a folha salarial sem encargos deve ser maior que zero.
   - A soma de `qtdClt + qtdMei`, quando informada em conjunto com `totalFuncionarios`, não pode ultrapassar o total de funcionários informado.
6. **Guardrails Éticos e de Fronteira:**
   - Nunca inventar dados, alterar números por conta própria nem expor nomes internos de agentes na interface.
   - Registrar os sinais relevantes (`juridico_flags`, `contabil_flags`, `ebitda_flags`, `valuation_flags`) no *Handoff Envelope* para os próximos agentes.