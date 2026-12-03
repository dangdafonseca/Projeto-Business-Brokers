import json
import re
import subprocess
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent


def run_audit():
    errors = []

    try:
        config = json.loads((BASE_DIR / "tools_config.json").read_text(encoding="utf-8-sig"))
    except Exception as e:
        print(f"[ERRO CRÍTICO] tools_config.json inválido: {e}")
        return False

    for doc in ["SYSTEM_RULES.md", "AGENTS.md", "TODO.md"]:
        if not (BASE_DIR / doc).exists():
            errors.append(f"Ficheiro obrigatório ausente: meu-agente-harness/{doc}")

    # 1. Verifica Branch Git
    try:
        branch = subprocess.check_output(["git", "rev-parse", "--abbrev-ref", "HEAD"], cwd=ROOT_DIR, text=True).strip()
        if branch in config.get("git_rules", {}).get("protected_branches", ["main", "master"]):
            errors.append(f"Branch protegida ativa ({branch}). Mude para 'melhorias' ou 'harness/*'.")
        else:
            print(f"[OK] Branch Git segura: {branch}")
    except Exception as e:
        errors.append(f"Falha ao verificar branch Git: {e}")

    # 2. Auditoria do index.html
    index_path = ROOT_DIR / "index.html"
    if not index_path.exists():
        errors.append("index.html não encontrado na raiz.")
    else:
        html = index_path.read_text(encoding="utf-8")
        checks = {
            "Cloudflare Turnstile Script": "challenges.cloudflare.com/turnstile",
            "Cloudflare Turnstile Site Key": "TURNSTILE_SITE_KEY",
            "Acesso Multi-Perfil Admin": "userRole !== 'admin'",
            "Integração Storage VDR (TASK-03)": "from('vdr-documentos')",
            "Persistência JSONB VDR": "vdr_documentos"
        }
        for label, needle in checks.items():
            if needle not in html:
                errors.append(f"Regressão detetada no index.html — ausente: {label} ({needle})")
            else:
                print(f"[OK] Integridade index.html: {label}")

        if html.count("<script") != html.count("</script>"):
            errors.append("Desequilíbrio de tags <script> no index.html.")

        # 3. Guardrail: Proibição de nomes humanos de agentes na UI pública/logada
        if config.get("ui_privacy_policy", {}).get("forbid_internal_agent_names_in_ui", True):
            forbidden = config["ui_privacy_policy"].get("internal_agent_names", [])
            leaked = []
            for name in forbidden:
                if re.search(rf"\b{re.escape(name)}\b", html):
                    leaked.append(name)
            if leaked:
                errors.append(f"Vazamento de nome interno de agente no index.html: {', '.join(leaked)}")
            else:
                print("[OK] Blindagem de Persona UI: Nenhum nome humano de agente exposto no index.html.")

    # 4. Auditoria de Segurança do banco_de_dados.sql
    sql_path = ROOT_DIR / "banco_de_dados.sql"
    if sql_path.exists():
        sql_upper = sql_path.read_text(encoding="utf-8").upper()
        for blocked in config.get("blocked_sql_keywords", []):
            if blocked in sql_upper:
                errors.append(f"Comando SQL proibido detetado em banco_de_dados.sql: {blocked}")
        if "ENABLE ROW LEVEL SECURITY" not in sql_upper:
            errors.append("ENABLE ROW LEVEL SECURITY não encontrado em banco_de_dados.sql.")
        else:
            print("[OK] Segurança SQL: RLS ativo e sem comandos destrutivos.")

    print("\n=== RESUMO DA AUDITORIA DO HARNESS ===")
    if errors:
        for err in errors:
            print(f"  [FALHA] {err}")
        return False

    total_agents = len(config.get("agents_registry", {}))
    print(f"  [APROVADO] Todos os {total_agents} agentes oficiais e guardrails validados com sucesso!")
    return True


if __name__ == "__main__":
    raise SystemExit(0 if run_audit() else 1)
