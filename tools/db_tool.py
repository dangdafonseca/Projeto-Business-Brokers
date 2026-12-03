import os
from dotenv import load_dotenv
from supabase import create_client, Client

# Procura o .env na raiz ou dentro de meu-agente-harness
load_dotenv(".env")
load_dotenv("meu-agente-harness/.env")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_ANON_KEY")


def get_supabase_client() -> Client:
    if not SUPABASE_URL or not SUPABASE_KEY:
        raise ValueError("SUPABASE_URL ou SUPABASE_ANON_KEY ausentes no ficheiro .env")
    return create_client(SUPABASE_URL, SUPABASE_KEY)


def query_table_safe(table_name: str, limit: int = 5) -> dict:
    """Consulta uma tabela no Supabase com retorno Self-Healing em caso de erro."""
    try:
        client = get_supabase_client()
        response = client.table(table_name).select("*").limit(limit).execute()
        return {
            "status": "success",
            "table": table_name,
            "count": len(response.data),
            "data": response.data
        }
    except Exception as exc:
        err_msg = str(exc)
        if "relation" in err_msg and "does not exist" in err_msg or "PGRST205" in err_msg:
            instruction = (
                f"A tabela '{table_name}' não existe no schema public. "
                "Verifique o nome exato da tabela (ex: 'profiles', 'agent_memory', 'agent_logs') antes de tentar novamente."
            )
        elif "permission denied" in err_msg or "RLS" in err_msg or "42501" in err_msg:
            instruction = (
                f"Acesso bloqueado por Row Level Security (RLS) na tabela '{table_name}'. "
                "Não tente contornar o RLS; utilize um utilizador autenticado ou valide as políticas no SQL Editor."
            )
        else:
            instruction = (
                f"Falha ao consultar '{table_name}': {err_msg}. "
                "Valide as variáveis SUPABASE_URL e SUPABASE_ANON_KEY no .env."
            )

        return {
            "status": "error",
            "error": err_msg,
            "actionable_instruction": instruction
        }


if __name__ == "__main__":
    print("Teste 1 (tabela inexistente):", query_table_safe("tabela_falsa"))
    print("Teste 2 (tabela agent_memory):", query_table_safe("agent_memory"))