import os
import json
import uuid
import requests
from pathlib import Path
from datetime import datetime, timezone
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent

load_dotenv(BASE_DIR / ".env")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")
GITHUB_REPO = os.getenv("GITHUB_REPO")


def log_to_supabase(session_id: str, action_type: str, status: str, target: str = "", details: dict = None):
    if not SUPABASE_URL or not SUPABASE_KEY or "cole_aqui" in SUPABASE_KEY:
        print("[AVISO] SUPABASE_SERVICE_ROLE_KEY não configurada no meu-agente-harness/.env.")
        return False

    url = f"{SUPABASE_URL}/rest/v1/agent_logs"
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation"
    }
    payload = {
        "session_id": session_id,
        "agent_role": "harness_runner",
        "action_type": action_type,
        "target_resource": target,
        "status": status,
        "details": details or {}
    }

    resp = requests.post(url, headers=headers, json=payload, timeout=10)
    if resp.status_code in (200, 201):
        print(f"[OK] Log gravado em agent_logs ({action_type} -> {status}).")
        return True
    print(f"[ERRO] Falha ao gravar em agent_logs: {resp.status_code} - {resp.text}")
    return False


def check_github_connection():
    if not GITHUB_TOKEN or not GITHUB_REPO or "cole_aqui" in GITHUB_TOKEN:
        print("[AVISO] GITHUB_TOKEN ou GITHUB_REPO não configurados no meu-agente-harness/.env.")
        return False

    url = f"https://api.github.com/repos/{GITHUB_REPO}"
    headers = {
        "Authorization": f"Bearer {GITHUB_TOKEN}",
        "Accept": "application/vnd.github+json"
    }
    resp = requests.get(url, headers=headers, timeout=10)
    if resp.status_code == 200:
        repo_data = resp.json()
        print(f"[OK] Repositório GitHub conectado: {repo_data.get('full_name')} (branch padrão: {repo_data.get('default_branch')}).")  # noqa: E501
        return True
    print(f"[ERRO] Falha ao conectar no GitHub: {resp.status_code} - {resp.text}")
    return False


def validate_workspace():
    harness_files = ["SYSTEM_RULES.md", "TODO.md", "tools_config.json"]
    root_files = ["index.html", "banco_de_dados.sql", "Resumo do Projeto 1.md"]

    missing_harness = [f for f in harness_files if not (BASE_DIR / f).exists()]
    missing_root = [f for f in root_files if not (ROOT_DIR / f).exists()]

    if missing_harness or missing_root:
        if missing_harness:
            print(f"[ERRO] Arquivos ausentes em meu-agente-harness/: {', '.join(missing_harness)}")
        if missing_root:
            print(f"[ERRO] Arquivos ausentes na raiz: {', '.join(missing_root)}")
        return False

    with open(BASE_DIR / "tools_config.json", "r", encoding="utf-8-sig") as f:
        config = json.load(f)
    print(f"[OK] Estrutura validada (Harness v{config.get('harness_version')} | Aprovação Humana: {config.get('require_human_approval')}).")  # noqa: E501
    return True


if __name__ == "__main__":
    session_id = f"harness-{datetime.now(timezone.utc).strftime('%Y%m%d-%H%M%S')}-{uuid.uuid4().hex[:6]}"
    print(f"=== INICIANDO VALIDAÇÃO AGENT HARNESS ({session_id}) ===")

    ws_ok = validate_workspace()
    gh_ok = check_github_connection()
    sb_ok = log_to_supabase(
        session_id=session_id,
        action_type="harness_bootstrap_check",
        status="success" if (ws_ok and gh_ok) else "blocked",
        target="workspace+github+supabase",
        details={"workspace_ok": ws_ok, "github_ok": gh_ok}
    )

    if ws_ok and gh_ok and sb_ok:
        print("\n[PRONTO] Bancada do Agent Harness validada com sucesso! Pode avançar para a TASK-02.")
    else:
        print("\n[ATENÇÃO] Ajuste as pendências acima e execute novamente.")
