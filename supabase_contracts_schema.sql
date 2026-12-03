-- Tabela de rascunhos, revisoes juridicas e emissao documental (Joaquim / Cockpit)
CREATE TABLE IF NOT EXISTS public.contract_drafts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo_documento text NOT NULL,
  etapa_fluxo text,
  titulo_documento text,
  conteudo_markdown text,
  variaveis_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  status_fluxo text NOT NULL DEFAULT 'rascunho',
  apontamentos_juridicos jsonb NOT NULL DEFAULT '[]'::jsonb,
  ressalva_humana_ativa boolean NOT NULL DEFAULT false,
  docx_path text,
  pdf_path text,
  exige_icp_brasil boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contract_drafts_created_at
  ON public.contract_drafts (created_at DESC);

ALTER TABLE public.contract_drafts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow_cockpit_contract_drafts" ON public.contract_drafts;
CREATE POLICY "allow_cockpit_contract_drafts"
  ON public.contract_drafts
  FOR ALL
  USING (true)
  WITH CHECK (true);

DROP TRIGGER IF EXISTS trg_protect_contract_drafts ON public.contract_drafts;
CREATE TRIGGER trg_protect_contract_drafts
  BEFORE DELETE ON public.contract_drafts
  FOR EACH STATEMENT EXECUTE FUNCTION public.prevent_mass_delete();
