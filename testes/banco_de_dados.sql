-- Criação de um Enum para restringir os tipos de perfis de acesso
CREATE TYPE user_role AS ENUM ('sell_side', 'buy_side', 'investidor', 'parceiro');

-- Criação da tabela de Perfis (Estende os dados do usuário autenticado no Supabase)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    role user_role NOT NULL,
    nome VARCHAR(255) NOT NULL,
    cpf VARCHAR(20) UNIQUE,
    email VARCHAR(255) UNIQUE NOT NULL,
    razao_social VARCHAR(255),
    cnpj VARCHAR(20) UNIQUE,
    endereco TEXT,
    
    -- Status iniciais da Jornada (Regras de Negócio)
    status VARCHAR(50) DEFAULT 'ATIVO',
    progresso_total INTEGER DEFAULT 0,
    
    -- Controle de datas
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Ativação da Segurança em Nível de Linha (RLS - Row Level Security)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Política RLS 1: O usuário só pode VER as informações do próprio perfil
CREATE POLICY "Usuário pode visualizar o próprio perfil" 
ON public.profiles FOR SELECT 
USING (auth.uid() = id);

-- Política RLS 2: O usuário só pode ATUALIZAR as informações do próprio perfil
CREATE POLICY "Usuário pode atualizar o próprio perfil" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

-- 1. Cria o bucket privado 'vdr-documentos' (limite de 25MB por ficheiro, apenas PDF/Excel/CSV)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'vdr-documentos',
    'vdr-documentos',
    false,
    26214400,
    ARRAY[
        'application/pdf',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv'
    ]
)
ON CONFLICT (id) DO NOTHING;

-- 2. Política RLS: Cada utilizador só pode fazer upload para a sua própria pasta (<user_id>/...)
CREATE POLICY "Users can upload own VDR documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'vdr-documentos'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- 3. Política RLS: Cada utilizador só pode visualizar/descarregar os seus próprios documentos
CREATE POLICY "Users can view own VDR documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'vdr-documentos'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

-- 4. Política RLS: Cada utilizador pode substituir ou apagar apenas os seus próprios documentos
CREATE POLICY "Users can update or delete own VDR documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
    bucket_id = 'vdr-documentos'
    AND (storage.foldername(name))[1] = auth.uid()::text
);

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS vdr_documentos jsonb DEFAULT '{}'::jsonb;

ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'admin';
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS nome VARCHAR(255),
    ADD COLUMN IF NOT EXISTS nome_representante VARCHAR(255),
    ADD COLUMN IF NOT EXISTS cpf VARCHAR(20),
    ADD COLUMN IF NOT EXISTS telefone VARCHAR(30),
    ADD COLUMN IF NOT EXISTS whatsapp VARCHAR(30),
    ADD COLUMN IF NOT EXISTS cep VARCHAR(20),
    ADD COLUMN IF NOT EXISTS rua VARCHAR(255),
    ADD COLUMN IF NOT EXISTS numero VARCHAR(30),
    ADD COLUMN IF NOT EXISTS complemento VARCHAR(100),
    ADD COLUMN IF NOT EXISTS bairro VARCHAR(120),
    ADD COLUMN IF NOT EXISTS cidade VARCHAR(120),
    ADD COLUMN IF NOT EXISTS uf VARCHAR(10),
    ADD COLUMN IF NOT EXISTS razao_social VARCHAR(255),
    ADD COLUMN IF NOT EXISTS cnpj VARCHAR(20),
    ADD COLUMN IF NOT EXISTS admin_aprovado BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'ATIVO',
    ADD COLUMN IF NOT EXISTS progresso_total INTEGER DEFAULT 0;