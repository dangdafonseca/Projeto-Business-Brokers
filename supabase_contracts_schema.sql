-- Tabela de gestão jurídica e minutas contratuais do Agente Joaquim (Cockpit Business Brokers)
CREATE TABLE IF NOT EXISTS public.contract_drafts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id TEXT,
    owner_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    tipo_documento TEXT NOT NULL CHECK (
        tipo_documento IN (
            'NDA_CONFIDENCIALIDADE',
            'MANDATO_INTERMEDIACAO',
            'LOI_CARTA_INTENCOES',
            'CCVQ_COMPRA_VENDA_QUOTAS',
            'TRESPASSE_ESTABELECIMENTO'
        )
    ),
    etapa_fluxo TEXT NOT NULL,
    titulo_documento TEXT NOT NULL,
    conteudo_markdown TEXT NOT NULL,
    variaveis_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    status_fluxo TEXT NOT NULL DEFAULT 'rascunho_template' CHECK (
        status_fluxo IN (
            'rascunho_template',
            'em_revisao_humana',
            'apontamento_juridico',
            'aprovado_definitivo',
            'enviado_d4sign',
            'assinado'
        )
    ),
    apontamentos_juridicos JSONB NOT NULL DEFAULT '[]'::jsonb,
    ressalva_humana_ativa BOOLEAN NOT NULL DEFAULT FALSE,
    docx_path TEXT,
    pdf_path TEXT,
    d4sign_document_uuid TEXT,
    exige_icp_brasil BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.contract_drafts ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename = 'contract_drafts'
          AND policyname = 'contract_drafts_owner_access'
    ) THEN
        CREATE POLICY contract_drafts_owner_access
            ON public.contract_drafts
            FOR ALL
            USING (auth.uid() = owner_user_id)
            WITH CHECK (auth.uid() = owner_user_id);
    END IF;
END
$$;
