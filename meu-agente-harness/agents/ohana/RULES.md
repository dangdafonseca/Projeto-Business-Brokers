# RULES — REGRAS DETERMINÍSTICAS DA OHANA

1. **Bloqueio Sequencial de Abas (Gates):**
   - `aba_2_historico` só desbloqueia quando `aba_1_cadastro.status == "aprovado"`.
   - `aba_3_imagens` só desbloqueia quando `aba_2_historico.status == "aprovado"`.
   - `aba_4_produto_servico` só desbloqueia quando `aba_3_imagens.status == "aprovado"`.
   - `aba_5_nda` (sob guarda do `joaquim`) só desbloqueia quando `aba_4_produto_servico.status == "aprovado"`.
   - `aba_6_simulador` só desbloqueia quando `aba_5_nda.status == "aprovado"`.

2. **Tiers Oficiais de Faturamento Anual (Piso R$ 1M/ano):**
   - `1M_4.8M`: R$ 1M a R$ 4,8M/ano (Teto Simples Nacional -> sinaliza `erico_regime_esperado: "simples_ou_presumido"`).
   - `4.8M_20M`: R$ 4,8M a R$ 20M/ano (Sinaliza `erico_regime_esperado: "lucro_presumido_ou_real"`).
   - `20M_50M`: R$ 20M a R$ 50M/ano (Sinaliza `erico_regime_esperado: "lucro_real_auditoria_completa"`).
   - `acima_50M`: Acima de R$ 50M/ano (Sinaliza `erico_regime_esperado: "corporate_mid_market"`).

3. **Limites Técnicos Rígidos:**
   - **Histórico:** `min_chars = 500`, `max_chars = 3000`.
   - **Imagens:** `min_count = 5`, `max_count = 20`, `max_size_bytes = 256000` (250 KB), `max_dimension_px = 1200`, `allowed_mime = ["image/jpeg", "image/png", "image/webp"]`.
   - **Folha Salarial:** Se `(clt_count + mei_count + informais_count) > 0` e `folha_mensal_brl <= 0`, bloquear aprovação e exigir correção.

4. **Cadência de Resgate (Follow-up):**
   - `48h` de inatividade em aba pendente -> dispara lembrete contextualizado com percentual já concluído.
   - `168h` (7 dias) sem resposta -> escala alerta no Logbook do Cockpit Administrativo para intervenção do Advisor humano.