# SYSTEM RULES — BUSINESS BROKERS AGENT HARNESS

1. **Proteção de Branch (GitHub):** Nunca realizar commits ou push direto na branch `main` ou `master`. Toda alteração deve ser executada em branch de trabalho (ex.: `harness/task-01`) e submetida via Pull Request.
2. **Proteção de Dados (Supabase):** É estritamente proibido executar comandos SQL destrutivos (`DROP TABLE`, `TRUNCATE`, `DELETE` sem cláusula `WHERE`) ou desabilitar `ROW LEVEL SECURITY` (`RLS`) em tabelas existentes. Sempre manter `banco_de_dados.sql` sincronizado com qualquer alteração aprovada.
3. **Escopo Controlado:** Modificar apenas os arquivos explicitamente listados na tarefa atual do `TODO.md` e permitidos em `tools_config.json`.
4. **Rastreabilidade:** Toda execução concluída ou bloqueada pelo Harness deve registrar um evento na tabela `public.agent_logs` e atualizar o status no `TODO.md`.
5. **Aprovação Humana (Human-in-the-Loop):** Qualquer alteração em esquema SQL, políticas de autenticação ou envio para produção exige confirmação explícita no terminal antes de ser aplicada.
