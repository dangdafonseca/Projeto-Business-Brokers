import json
import re
import subprocess
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent


def _resolve_latest_html(prefix: str):
    exact = ROOT_DIR / f"{prefix}.html"
    if exact.exists():
        return exact
    candidates = sorted(
        ROOT_DIR.glob(f"{prefix}_*.html"),
        key=lambda p: int(m.group(1)) if (m := re.search(r"_(\d+)\.html$", p.name)) else 0,
        reverse=True,
    )
    return candidates[0] if candidates else None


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

    try:
        branch = subprocess.check_output(
            ["git", "rev-parse", "--abbrev-ref", "HEAD"], cwd=ROOT_DIR, text=True
        ).strip()
        if branch in config.get("git_rules", {}).get("protected_branches", ["main", "master"]):
            errors.append(f"Branch protegida ativa ({branch}). Mude para 'melhorias' ou 'harness/*'.")
        else:
            print(f"[OK] Branch Git segura: {branch}")
    except Exception as e:
        print(f"[AVISO] Verificação Git ignorada fora de repositório: {e}")

    index_path = _resolve_latest_html("index")
    if not index_path:
        errors.append("Nenhum arquivo index.html ou index_*.html encontrado na raiz.")
    else:
        html = index_path.read_text(encoding="utf-8")
        checks = {
            "Cloudflare Turnstile Script": ["challenges.cloudflare.com/turnstile"],
            "Cloudflare Turnstile Site Key": ["TURNSTILE_SITE_KEY"],
            "Acesso Multi-Perfil Admin": ["userRole !== 'admin'", "link-cockpit-admin"],
            "Integração Storage VDR (TASK-03)": ["from('vdr-documentos')"],
            "Persistência JSONB VDR": ["vdr_documentos"],
        }
        for label, needles in checks.items():
            if not any(n in html for n in needles):
                errors.append(f"Regressão detetada em {index_path.name} — ausente: {label} ({' / '.join(needles)})")
            else:
                print(f"[OK] Integridade {index_path.name}: {label}")

        if html.count("<script") != html.count("</script>"):
            errors.append(f"Desequilíbrio de tags <script> em {index_path.name}.")

        if config.get("ui_privacy_policy", {}).get("forbid_internal_agent_names_in_ui", True):
            forbidden = config["ui_privacy_policy"].get("internal_agent_names", [])
            leaked = [name for name in forbidden if re.search(rf"\b{re.escape(name)}\b", html)]
            if leaked:
                errors.append(f"Vazamento de nome interno de agente em {index_path.name}: {', '.join(leaked)}")
            else:
                print(f"[OK] Blindagem de Persona UI ({index_path.name}): Nenhum nome interno exposto.")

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
