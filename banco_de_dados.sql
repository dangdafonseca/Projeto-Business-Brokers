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