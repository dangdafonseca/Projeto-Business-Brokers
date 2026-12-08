# TODO - Projeto Business Brokers (Agent Harness)

## Em Andamento
- [ ] **Etapa 2.1:** Criar arquivos de estado externo (`TODO.md` e `plan.json`) na raiz do projeto.
- [ ] **Etapa 2.2:** Criar tabelas `agent_memory` e `agent_logs` no Supabase com RLS ativo.
- [ ] **Etapa 2.3:** Criar script `harness_runner.py` com truncamento inteligente (Head/Tail).

## Concluído
- [x] **Etapa 1.1:** Repositório configurado, `.gitignore` validado e proteção de branch `main` ativada no GitHub.
- [x] **Etapa 1.2:** Constituição do Agente criada em `.clinerules`.

## Próximos Módulos (Backlog)
- [ ] **Módulo 3:** Conectar servidores MCP (Supabase e GitHub) e criar ferramentas *Self-Healing*.
- [ ] **Módulo 4:** Configurar GitHub Actions (`verify.yml`) e *Circuit Breaker* no `harness_runner.py`.
- [ ] **Módulo 5:** Implementar bloqueio de exclusão em massa no Supabase e subagentes isolados.
- [ ] **Módulo 6:** Criar view de observabilidade `vw_agent_performance`.