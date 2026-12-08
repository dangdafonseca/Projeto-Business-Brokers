# TODO — IMPLANTAÇÃO AGENT HARNESS (BUSINESS BROKERS)

## Concluídas
- [x] **TASK-01:** Validar conexão do `harness_runner.py` com Supabase (`public.agent_logs`), GitHub e arquivos da raiz (`../index.html`, `../banco_de_dados.sql`).
- [x] **TASK-02:** Criar bucket privado `vdr-documentos` no Supabase Storage com políticas RLS por `auth.uid()` e registrar o SQL em `../banco_de_dados.sql`.
- [x] **TASK-03:** Conectar `handleFileUpload` (Passo 2 do `../index.html`) ao upload real no Storage e persistir o status na coluna `profiles.vdr_documentos`.

## Próximas Tarefas
- [ ] **TASK-04:** Integrar Edge Function de triagem contábil via Gemini API substituindo o `setTimeout` simulado no Passo 2.