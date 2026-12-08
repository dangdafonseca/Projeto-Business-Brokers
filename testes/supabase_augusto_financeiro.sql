create table if not exists public.bbb_financeiro_lancamentos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('pagar', 'receber')),
  categoria text not null,
  descricao text not null,
  contraparte text not null,
  projeto_codigo text null,
  valor numeric(14,2) not null check (valor >= 0),
  data_emissao date not null default current_date,
  data_vencimento date not null,
  data_liquidacao date null,
  status text not null default 'pendente' check (status in ('pendente', 'vence_hoje', 'atrasado', 'liquidado', 'cancelado')),
  regua_cobranca_etapa text null,
  ultimo_alerta_em timestamptz null,
  conciliado boolean not null default false,
  comprovante_url text null,
  observacoes text null,
  criado_por text not null default 'AUGUSTO',
  atualizado_em timestamptz not null default now()
);

create table if not exists public.bbb_conciliacao_bancaria (
  id uuid primary key default gen_random_uuid(),
  conta_bancaria text not null,
  data_movimento date not null,
  historico_banco text not null,
  valor numeric(14,2) not null,
  lancamento_id uuid null references public.bbb_financeiro_lancamentos(id) on delete set null,
  status_conciliacao text not null default 'pendente' check (status_conciliacao in ('pendente', 'conciliado', 'divergente')),
  competencia_mes text not null,
  criado_em timestamptz not null default now()
);

create table if not exists public.bbb_fechamento_contabil (
  competencia_mes text primary key,
  total_receitas_liquidadas numeric(14,2) not null default 0,
  total_despesas_liquidadas numeric(14,2) not null default 0,
  resultado_caixa numeric(14,2) not null default 0,
  pendencias_conciliacao int not null default 0,
  status_dossie text not null default 'aberto' check (status_dossie in ('aberto', 'em_revisao', 'enviado_contabilidade', 'fechado')),
  observacoes_augusto text null,
  atualizado_em timestamptz not null default now()
);

alter table public.bbb_financeiro_lancamentos enable row level security;
alter table public.bbb_conciliacao_bancaria enable row level security;
alter table public.bbb_fechamento_contabil enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'bbb_financeiro_lancamentos' and policyname = 'acesso_governanca_bbb_lancamentos'
  ) then
    create policy acesso_governanca_bbb_lancamentos
      on public.bbb_financeiro_lancamentos
      for all
      to authenticated
      using (auth.jwt() ->> 'email' = 'danilo@businessbrokers.com.br')
      with check (auth.jwt() ->> 'email' = 'danilo@businessbrokers.com.br');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'bbb_conciliacao_bancaria' and policyname = 'acesso_governanca_bbb_conciliacao'
  ) then
    create policy acesso_governanca_bbb_conciliacao
      on public.bbb_conciliacao_bancaria
      for all
      to authenticated
      using (auth.jwt() ->> 'email' = 'danilo@businessbrokers.com.br')
      with check (auth.jwt() ->> 'email' = 'danilo@businessbrokers.com.br');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'bbb_fechamento_contabil' and policyname = 'acesso_governanca_bbb_fechamento'
  ) then
    create policy acesso_governanca_bbb_fechamento
      on public.bbb_fechamento_contabil
      for all
      to authenticated
      using (auth.jwt() ->> 'email' = 'danilo@businessbrokers.com.br')
      with check (auth.jwt() ->> 'email' = 'danilo@businessbrokers.com.br');
  end if;
end
$$;
