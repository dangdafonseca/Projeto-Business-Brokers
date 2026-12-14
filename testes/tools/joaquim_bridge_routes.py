import json
import os
import base64
import urllib.request
import urllib.error
from pathlib import Path
import re

ROOT_DIR = Path(__file__).resolve().parent.parent


def _load_joaquim_helpers():
    helpers = {}
    try:
        from tools import contract_templates as ct
        helpers["list_templates"] = getattr(ct, "list_available_templates", None)
        helpers["get_bundle"] = getattr(ct, "get_template_bundle", None)
        helpers["render_placeholders"] = getattr(ct, "render_placeholders", None)
    except Exception as e:
        helpers["templates_err"] = str(e)

    try:
        from tools import contract_generator as cg
        helpers["generate_docx"] = getattr(cg, "generate_contract_docx", None)
    except Exception as e:
        helpers["generator_err"] = str(e)

    try:
        from tools import contract_auditor_and_pdf as ca
        helpers["audit_contract"] = getattr(ca, "audit_edited_contract", None)
        helpers["convert_pdf"] = getattr(ca, "convert_approved_docx_to_pdf", None)
    except Exception as e:
        helpers["auditor_err"] = str(e)

    return helpers


def _call_flexible(fn, *args, **kwargs):
    if not callable(fn):
        raise RuntimeError("Função auxiliar do Joaquim não disponível.")
    try:
        return fn(*args, **kwargs)
    except TypeError:
        if args and isinstance(args[0], dict):
            return fn(args[0])
        if kwargs:
            return fn(kwargs)
        raise


def handle_joaquim_get(path: str):
    h = _load_joaquim_helpers()
    if path == "/api/joaquim/templates":
        if callable(h.get("list_templates")):
            data = h["list_templates"]()
            return 200, {"status": "ok", "templates": data}
        fallback = [
            "NDA_CONFIDENCIALIDADE",
            "MANDATO_INTERMEDIACAO",
            "LOI_CARTA_INTENCOES",
            "CCVQ_COMPRA_VENDA_QUOTAS",
        ]
        return 200, {"status": "ok", "templates": fallback, "mode": "fallback"}
    return None


def handle_joaquim_post(path: str, payload: dict):
    h = _load_joaquim_helpers()
    payload = payload or {}

    if path == "/api/joaquim/template":
        tipo = payload.get("tipo_contrato") or payload.get("template_id") or "NDA_CONFIDENCIALIDADE"
        dados = payload.get("dados") or payload.get("campos") or {}
        flags_ohana = payload.get("flags_ohana") or {}

        bundle = None
        if callable(h.get("get_bundle")):
            try:
                bundle = _call_flexible(h["get_bundle"], tipo, dados, flags_ohana)
            except TypeError:
                try:
                    bundle = h["get_bundle"](tipo)
                except Exception:
                    bundle = None

        texto = ""
        if isinstance(bundle, dict):
            texto = (
                bundle.get("conteudo_markdown")
                or bundle.get("texto_minuta")
                or bundle.get("minuta")
                or bundle.get("template")
                or ""
            )
        elif isinstance(bundle, str):
            texto = bundle

        if callable(h.get("render_placeholders")) and texto and isinstance(dados, dict) and dados:
            try:
                rendered = _call_flexible(h["render_placeholders"], texto, dados)
                if isinstance(rendered, str) and rendered.strip():
                    texto = rendered
            except Exception:
                pass

        exige_conjunta = bool(
            flags_ohana.get("exigir_procuracao_ou_socio")
            or (flags_ohana.get("cpf_in_qsa") is False)
        )
        if exige_conjunta and texto:
            nota = (
                "\n\n[ALERTA SOCIETÁRIO OHANA]: Exigir assinatura conjunta de sócio administ"
                "rador ou procuração com poderes específicos."
            )
            if nota.strip() not in texto:
                texto += nota

        return 200, {
            "status": "ok",
            "tipo_contrato": tipo,
            "minuta": texto,
            "exige_assinatura_conjunta_ou_procuracao": exige_conjunta,
            "bundle": bundle if isinstance(bundle, dict) else {"tipo": tipo},
        }

    if path == "/api/joaquim/auditar":
        texto = payload.get("texto_contrato") or payload.get("minuta") or ""
        metadados = payload.get("metadados") or {}
        if callable(h.get("audit_contract")):
            res = _call_flexible(h["audit_contract"], texto, metadados)
            return 200, {"status": "ok", "auditoria": res}

        pendentes = re.findall(r"\{\{[^}]+\}\}", texto)
        aprovado = len(pendentes) == 0 and len(texto.strip()) > 0
        return 200, {
            "status": "ok",
            "mode": "fallback",
            "auditoria": {
                "aprovado_definitivo": aprovado,
                "placeholders_pendentes": pendentes,
                "observacoes": ["Verificação local de placeholders {{...}} concluída."],
            },
        }

    if path == "/api/joaquim/d4sign/enviar":
        return _enviar_documento_d4sign(payload)
    if path == "/api/joaquim/d4sign/webhook":
        return _receber_webhook_d4sign(payload)
    if path == "/api/joaquim/gerar-documentos":
        tipo = payload.get("tipo_contrato") or payload.get("template_id") or "CONTRATO_JOAQUIM"
        texto = payload.get("texto_contrato") or payload.get("minuta") or ""
        metadados = payload.get("metadados") or {}
        gerar_pdf = bool(payload.get("gerar_pdf", True))

        raw_slug = str(metadados.get("slug_projeto") or metadados.get("projeto") or "projeto-sell-side")
    slug_limpo = re.sub(r"[^a-z0-9-]+", "-", raw_slug.lower()).strip("-") or "projeto-sell-side"
    out_dir = ROOT_DIR / "projeto" / slug_limpo / "biblioteca-pdf"
    if bool(metadados.get("apenas_criar_pasta")):
        out_dir.mkdir(parents=True, exist_ok=True)
        return 200, {
            "status": "ok",
            "slug_projeto": slug_limpo,
            "caminho_pdf_biblioteca": f"projeto/{slug_limpo}/biblioteca-pdf/",
            "pasta_criada": out_dir.exists(),
        }
        out_dir.mkdir(parents=True, exist_ok=True)
        base_name = re.sub(r"[^A-Za-z0-9_-]+", "_", tipo).strip("_") or "contrato"
        docx_path = out_dir / f"{base_name}.docx"
        pdf_path = out_dir / f"{base_name}.pdf"

        docx_result = None
        if callable(h.get("generate_docx")):
            try:
                docx_result = _call_flexible(h["generate_docx"], texto, str(docx_path), metadados)
            except TypeError:
                docx_result = _call_flexible(h["generate_docx"], tipo, texto, str(docx_path))

        if not docx_path.exists():
            docx_path.write_text(texto, encoding="utf-8")

        pdf_result = None
        if gerar_pdf and callable(h.get("convert_pdf")):
            try:
                pdf_result = _call_flexible(h["convert_pdf"], str(docx_path), str(pdf_path))
            except Exception as e:
                pdf_result = {"erro": str(e)}

        return 200, {
            "status": "ok",
            "docx_path": str(docx_path),
            "docx_exists": docx_path.exists(),
            "pdf_path": str(pdf_path) if pdf_path.exists() else None,
            "pdf_exists": pdf_path.exists(),
            "docx_result": docx_result,
            "pdf_result": pdf_result,
        }

    return None


def _atualizar_supabase_d4sign(d4sign_uuid: str, status_assinatura: str, contrato_id: str | None = None) -> dict:
    sb_url = (os.environ.get("SUPABASE_URL") or "").rstrip("/")
    sb_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("SUPABASE_ANON_KEY") or ""
    if not sb_url or not sb_key:
        return {"atualizado_supabase": False, "motivo": "SUPABASE_URL ou chave nao configurada no ambiente"}
    filtro = f"id=eq.{contrato_id}" if contrato_id else f"d4sign_uuid=eq.{d4sign_uuid}"
    endpoint = f"{sb_url}/rest/v1/contratos_documentos?{filtro}"
    body = json.dumps({"status_assinatura_d4sign": status_assinatura}).encode("utf-8")
    req = urllib.request.Request(
        endpoint,
        data=body,
        method="PATCH",
        headers={
            "apikey": sb_key,
            "Authorization": f"Bearer {sb_key}",
            "Content-Type": "application/json",
            "Prefer": "return=representation",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            raw_resp = resp.read().decode("utf-8")
            return {"atualizado_supabase": True, "http_status": resp.status, "dados": json.loads(raw_resp or "[]")}
    except Exception as exc:
        return {"atualizado_supabase": False, "erro": str(exc)}


def _enviar_documento_d4sign(payload: dict) -> tuple[int, dict]:
    d4_url = (os.environ.get("D4SIGN_API_URL") or "https://secure.d4sign.com.br/api/v1").rstrip("/")
    d4_token = os.environ.get("D4SIGN_TOKEN") or ""
    d4_crypt = os.environ.get("D4SIGN_CRYPT_KEY") or ""
    cofre_uuid = payload.get("cofre_uuid") or os.environ.get("D4SIGN_SAFE_UUID") or ""
    contrato_id = payload.get("contrato_id")
    slug_projeto = re.sub(r"[^a-z0-9-]+", "-",
                     str(payload.get("slug_projeto") or "projeto-sell-side").lower()).strip("-")
    pdf_rel = payload.get("caminho_pdf") or f"projeto/{slug_projeto}/biblioteca-pdf/CONTRATO_JOAQUIM.pdf"
    pdf_abs = ROOT_DIR / pdf_rel

    if not d4_token or not cofre_uuid:
        sim_uuid = payload.get("d4sign_uuid") or f"d4sign-local-{slug_projeto}"
        sb_res = _atualizar_supabase_d4sign(sim_uuid, "pendente", contrato_id=contrato_id)
        return 200, {
            "status": "pendente_assinatura",
            "modo": "preparado_sem_credencial_d4sign",
            "d4sign_uuid": sim_uuid,
            "status_assinatura_d4sign": "pendente",
            "arquivo_pdf": str(pdf_abs),
            "pdf_existe": pdf_abs.exists(),
            "supabase": sb_res,
        }

    if not pdf_abs.exists():
        return 404, {"erro": f"PDF nao encontrado em {pdf_abs}"}

    with open(pdf_abs, "rb") as f:
        b64_pdf = base64.b64encode(f.read()).decode("ascii")

    url_upload = f"{d4_url}/documents/{cofre_uuid}/upload?tokenAPI={d4_token}&cryptKey={d4_crypt}"
    body = json.dumps({
        "base64_binary_file": b64_pdf,
        "mime_type": "application/pdf",
        "name": pdf_abs.name,
    }).encode("utf-8")
    req = urllib.request.Request(url_upload, data=body, method="POST", headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=25) as resp:
        d4_data = json.loads(resp.read().decode("utf-8") or "{}")

    doc_uuid = d4_data.get("uuid") or d4_data.get("key") or ""
    sb_res = (
        _atualizar_supabase_d4sign(doc_uuid, "pendente", contrato_id=contrato_id)
        if doc_uuid else {"atualizado_supabase": False}
    )
    return 200, {
        "status": "enviado_d4sign",
        "d4sign_uuid": doc_uuid,
        "status_assinatura_d4sign": "pendente",
        "d4sign_response": d4_data,
        "supabase": sb_res,
    }


def _receber_webhook_d4sign(payload: dict) -> tuple[int, dict]:
    doc_uuid = str(payload.get("uuid") or payload.get("uuid_doc") or payload.get("d4sign_uuid") or "").strip()
    contrato_id = payload.get("contrato_id")
    evento = str(payload.get("type_post") or payload.get("evento") or payload.get("status") or "assinado").lower()
    if not doc_uuid and not contrato_id:
        return 400, {"erro": "Informe uuid/d4sign_uuid ou contrato_id no callback da D4Sign"}

    novo_status = (
        "assinado_d4sign"
        if any(k in evento for k in ("assin", "finaliz", "conclu", "signed", "done", "4"))
        else "pendente"
    )
    sb_res = _atualizar_supabase_d4sign(doc_uuid, novo_status, contrato_id=contrato_id)
    return 200, {
        "status": "ok",
        "d4sign_uuid": doc_uuid,
        "status_assinatura_d4sign": novo_status,
        "supabase": sb_res,
    }
