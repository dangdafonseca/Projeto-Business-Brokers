from http.server import ThreadingHTTPServer
"""Ponte HTTP local entre o Cockpit Admin (cockpit.html) e os agentes/motor do Business Brokers."""

from datetime import datetime
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
from pathlib import Path
import urllib.error
import urllib.parse
import urllib.request

from tools.contract_auditor_and_pdf import audit_edited_contract, convert_approved_docx_to_pdf
from tools.contract_generator import generate_contract_docx
from tools.contract_templates import CONTRACT_TEMPLATES

OUTPUT_DIR = Path("output_contratos")
ALL_AGENTS = [
    "ohana",
    "joaquim",
    "erico",
    "norman",
    "vanessa",
    "rafaela",
    "maris",
    "consigliere",
]

PROJECT_STATE: dict = {
    "nome_projeto": "Projeto Sell-Side",
    "escopo_nda": ["sell-side", "buy-side", "investidores", "parceiros"],
    "etapa_atual": "etapa_1_captacao",
    "versao_dados": "v1.0",
    "estado_versao": "DRAFT",
    "ultima_janela_atualizacao": None,
    "vitrine_publicada": False,
    "vitrine_negocios_prontos": 0,
    "release_gate": {
        "mandato_assinado": False,
        "auditoria_qoe_concluida": False,
        "valuation_alinhado": False,
        "anonimizacao_verificada": False,
        "parecer_consigliere_ok": False,
        "aprovacao_sell_side_ok": False,
    },
    "ultimo_parecer_consigliere": None,
    "historico_versoes": [
        {
            "versao": "v1.0",
            "estado": "DRAFT",
            "registrado_em": datetime.now().isoformat(),
            "motivo": "Inicialização do projeto no Cockpit Admin",
        }
    ],
}


def _supabase_headers(key: str, extra: dict | None = None) -> dict:
    headers = {
        "apikey": key,
        "Content-Type": "application/json",
    }
    if key.startswith("eyJ"):
        headers["Authorization"] = f"Bearer {key}"
    if extra:
        headers.update(extra)
    return headers


def _load_agents_and_knowledge_summary() -> dict:
    harness_root = Path(__file__).resolve().parent.parent / "meu-agente-harness"
    base_file = harness_root / "knowledge" / "contabil_tributario_anbima_base.md"
    base_excerpt = ""
    if base_file.exists():
        base_excerpt = base_file.read_text(encoding="utf-8")[:1800]

    agents_info = {}
    for agent_name in ALL_AGENTS:
        agent_dir = harness_root / "agents" / agent_name
        schema_file = agent_dir / "schema.json"
        examples_file = agent_dir / "examples.json"
        agents_info[agent_name] = {
            "disponivel": agent_dir.exists(),
            "schema_presente": schema_file.exists(),
            "examples_presente": examples_file.exists(),
        }

    return {
        "status": "ok",
        "agentes": agents_info,
        "base_contabil_tributario_anbima": {
            "arquivo": "meu-agente-harness/knowledge/contabil_tributario_anbima_base.md",
            "existe": base_file.exists(),
            "certificacoes_anbima": [
                "CPA-10",
                "CPA-20",
                "CEA",
                "C-Pro R",
                "C-Pro I",
                "CFG",
                "CGA",
                "CGE",
            ],
            "reforma_tributaria_transicao": "2026-2033 (CBS, IBS, Imposto Seletivo e tributos legados)",
            "trecho_base": base_excerpt,
        },
    }


def _fetch_contract_drafts_from_supabase(limit: int = 20) -> dict:
    import os

    url = (os.getenv("SUPABASE_URL") or "").rstrip("/")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_ANON_KEY") or ""
    if not url or not key:
        local_drafts = []
        if OUTPUT_DIR.exists():
            for idx, docx_file in enumerate(sorted(OUTPUT_DIR.glob("*.docx"), reverse=True)[:limit], start=1):
                pdf_candidate = docx_file.with_suffix(".pdf")
                local_drafts.append({
                    "id": f"local-{idx}-{docx_file.stem}",
                    "tipo_documento": docx_file.stem.split("_202")[0].upper(),
                    "titulo_documento": docx_file.stem,
                    "status_fluxo": "aprovado_definitivo",
                    "docx_path": str(docx_file.resolve()),
                    "pdf_path": str(pdf_candidate.resolve()) if pdf_candidate.exists() else None,
                    "exige_icp_brasil": not docx_file.stem.lower().startswith("nda_"),
                    "origem": "local_output_contratos",
                })
        return {"origem": "local", "rascunhos": local_drafts}

    endpoint = f"{url}/rest/v1/contract_drafts?select=*&order=created_at.desc&limit={limit}"
    headers = _supabase_headers(key)
    req = urllib.request.Request(endpoint, headers=headers, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            rows = json.loads(resp.read().decode("utf-8"))
            return {"origem": "supabase", "rascunhos": rows if isinstance(rows, list) else []}
    except urllib.error.HTTPError as exc:
        return {
            "origem": "erro_supabase",
            "erro_http": exc.code,
            "detalhe": exc.read().decode("utf-8", errors="ignore"),
            "rascunhos": [],
        }
    except Exception as exc:
        return {"origem": "erro_supabase", "erro": str(exc), "rascunhos": []}


def _persist_contract_draft_to_supabase(record: dict) -> dict:
    import os

    url = (os.getenv("SUPABASE_URL") or "").rstrip("/")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_ANON_KEY") or ""
    if not url or not key:
        return {"persistido": False, "motivo": "SUPABASE_URL ou chave de API não configurada no ambiente."}

    endpoint = f"{url}/rest/v1/contract_drafts"
    headers = _supabase_headers(key, {"Prefer": "return=representation"})
    req = urllib.request.Request(
        endpoint,
        data=json.dumps(record, ensure_ascii=False).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            saved = json.loads(resp.read().decode("utf-8"))
            return {"persistido": True, "registro": saved[0] if isinstance(saved, list) and saved else saved}
    except urllib.error.HTTPError as exc:
        return {"persistido": False, "erro_http": exc.code, "detalhe": exc.read().decode("utf-8", errors="ignore")}
    except Exception as exc:
        return {"persistido": False, "erro": str(exc)}


def _registrar_nome_projeto_payload(data: dict) -> dict:
    nome_projeto = (data.get("nome_projeto") or "").strip() or "Projeto Sem Nome"
    escopo_nda = data.get("escopo_nda") or ["sell-side", "buy-side", "investidores", "parceiros"]
    PROJECT_STATE["nome_projeto"] = nome_projeto
    PROJECT_STATE["escopo_nda"] = escopo_nda
    return {
        "status": "nome_projeto_registrado",
        "nome_projeto": nome_projeto,
        "versao_dados": PROJECT_STATE["versao_dados"],
        "estado_versao": PROJECT_STATE["estado_versao"],
        "escopo_nda": escopo_nda,
        "agentes_notificados": ALL_AGENTS,
    }


def _avaliar_release_gate(data: dict) -> dict:
    gate = dict(PROJECT_STATE["release_gate"])
    for key in gate:
        if key in data:
            gate[key] = bool(data[key])
    PROJECT_STATE["release_gate"] = gate

    travas_ok = all(gate.values())
    publicar_solicitado = bool(data.get("publicar_na_vitrine", False))
    if publicar_solicitado and travas_ok:
        PROJECT_STATE["vitrine_publicada"] = True
        PROJECT_STATE["vitrine_negocios_prontos"] = max(1, int(PROJECT_STATE.get("vitrine_negocios_prontos") or 0))
        PROJECT_STATE["etapa_atual"] = "etapa_6_vitrine_ativa"
        PROJECT_STATE["estado_versao"] = f"FROZEN_{PROJECT_STATE['versao_dados']}"

    return {
        "status": "vitrine_publicada" if PROJECT_STATE["vitrine_publicada"] else "aguardando_travas_release_gate",
        "nome_projeto": PROJECT_STATE["nome_projeto"],
        "versao_dados": PROJECT_STATE["versao_dados"],
        "estado_versao": PROJECT_STATE["estado_versao"],
        "release_gate": gate,
        "todas_travas_aprovadas": travas_ok,
        "vitrine_publicada": PROJECT_STATE["vitrine_publicada"],
        "maris_habilitada": PROJECT_STATE["vitrine_publicada"],
    }


def _registrar_atualizacao_sell_side(data: dict) -> dict:
    variacao_pct = float(data.get("variacao_percentual_relevante") or 0.0)
    alteracao_critica = bool(data.get("alteracao_societaria_ou_fiscal", False))
    motivo = (data.get("motivo") or "Atualização solicitada pelo sell-side").strip()
    material = abs(variacao_pct) >= 3.0 or alteracao_critica

    if not material:
        return {
            "status": "nota_registrada_sem_reprocessamento",
            "nome_projeto": PROJECT_STATE["nome_projeto"],
            "versao_dados": PROJECT_STATE["versao_dados"],
            "estado_versao": PROJECT_STATE["estado_versao"],
            "material": False,
            "motivo": motivo,
            "cadeia_revalidacao": [],
            "mensagem": "Variação abaixo do limiar de materialidade (3%); registrada em nota sem derrubar a esteira.",
        }

    if PROJECT_STATE["estado_versao"].startswith("FROZEN"):
        atual_num = int(PROJECT_STATE["versao_dados"].lstrip("v").split(".")[0] or "1")
        nova_versao = f"v{atual_num + 1}.0"
        PROJECT_STATE["versao_dados"] = nova_versao
        PROJECT_STATE["estado_versao"] = f"EM_REVISAO_{nova_versao}"
        PROJECT_STATE["vitrine_publicada"] = False
        PROJECT_STATE["ultima_janela_atualizacao"] = datetime.now().isoformat()
        PROJECT_STATE["historico_versoes"].append({
            "versao": nova_versao,
            "estado": PROJECT_STATE["estado_versao"],
            "registrado_em": PROJECT_STATE["ultima_janela_atualizacao"],
            "motivo": motivo,
        })

    return {
        "status": "nova_versao_em_revalidacao",
        "nome_projeto": PROJECT_STATE["nome_projeto"],
        "versao_dados": PROJECT_STATE["versao_dados"],
        "estado_versao": PROJECT_STATE["estado_versao"],
        "material": True,
        "motivo": motivo,
        "vitrine_publicada": PROJECT_STATE["vitrine_publicada"],
        "cadeia_revalidacao": ["erico", "norman", "vanessa", "rafaela", "consigliere"],
    }


def gerar_teaser_pptx(nome_projeto: str, swot_data: dict, output_dir: Path) -> Path:
    """Gera arquivo PPTX editável (com fallback seguro caso python-pptx não esteja instalado)."""
    output_dir.mkdir(parents=True, exist_ok=True)
    safe_name = "".join(ch if ch.isalnum() or ch in ("-", "_") else "_" for ch in nome_projeto).strip("_") or "Projeto"
    pptx_path = output_dir / f"Teaser_{safe_name}.pptx"
    try:
        from pptx import Presentation

        prs = Presentation()
        slide_layout = prs.slide_layouts[1]
        s1 = prs.slides.add_slide(prs.slide_layouts[0])
        s1.shapes.title.text = f"Teaser Cego — {nome_projeto}"
        s1.placeholders[1].text = "Análise SWOT & Pré-Diagnóstico Multiagente (Business Brokers)"
        s2 = prs.slides.add_slide(slide_layout)
        s2.shapes.title.text = "Forças & Oportunidades"
        s2.placeholders[1].text = "\n".join(swot_data.get("forcas", []) + swot_data.get("oportunidades", []))
        s3 = prs.slides.add_slide(slide_layout)
        s3.shapes.title.text = "Fraquezas, Ameaças & Pré-Diagnóstico de Melhorias"
        linhas = [
            f"Fraqueza: {i.get('fraqueza')} | Melhoria: {i.get('pre_diagnostico_melhoria')}"
            for i in swot_data.get("fraquezas_e_pre_diagnostico", [])
        ]
        linhas += [
            f"Ameaça: {i.get('ameaca')} | Melhoria: {i.get('pre_diagnostico_melhoria')}"
            for i in swot_data.get("ameacas_e_pre_diagnostico", [])
        ]
        s3.placeholders[1].text = "\n".join(linhas)
        prs.save(str(pptx_path))
    except Exception:
        payload = f"PPTX_TEASER|{nome_projeto}|{json.dumps(swot_data, ensure_ascii=False)}"
        pptx_path.write_text(payload, encoding="utf-8")
    return pptx_path


def avaliar_match_buy_side(nome_projeto: str, vitrine_prontos: int, varredura_24h: bool = True) -> dict:
    ativa = bool(vitrine_prontos >= 1)
    return {
        "agente": "Maris",
        "etapa_fluxo": "Etapa 5 - Vitrine Privada & Closing",
        "nome_projeto": nome_projeto or PROJECT_STATE["nome_projeto"],
        "varredura_24h_sell_side_ohana": varredura_24h,
        "varredura_24h_buy_side_maris": varredura_24h,
        "vitrine_negocios_prontos": vitrine_prontos,
        "prospecao_buy_side_ativa": ativa,
        "motivo_status": (
            "Vitrine ativa com ao menos 1 negócio pronto; prospecção buy-side liberada."
            if ativa
            else "Aguardando ao menos 1 negócio pronto na Vitrine (sell-side primeiro)."
        ),
    }


def processar_acao_consigliere(nome_projeto: str, acao: str, observacao_ajustada: str = "") -> dict:
    acao_limpa = (acao or "aceitar").strip().lower()
    agentes_mesa = ["ohana", "joaquim", "erico", "norman", "vanessa", "rafaela", "maris"]
    parecer = {
        "agente": "Consigliere",
        "etapa_fluxo": "Etapa 5 - VDR, Due Diligence, LOI/SPA & Deal Closing",
        "nome_projeto": nome_projeto or PROJECT_STATE["nome_projeto"],
        "acao_decisao": acao_limpa,
        "observacao_ativa": observacao_ajustada
        or "Cenário alternativo legal/contábil e filtro final de concisão.",
        "mesa_agentes_convocada": agentes_mesa if acao_limpa in ("aceitar", "ajustar") else [],
        "execucao_acionada": acao_limpa in ("aceitar", "ajustar"),
        "registrado_em": datetime.now().isoformat(),
    }
    PROJECT_STATE["ultimo_parecer_consigliere"] = parecer
    return parecer


class CockpitBridgeHandler(BaseHTTPRequestHandler):
    """Recebe pedidos de auditoria, esteira sell-side, vitrine, buy-side e closing do cockpit.html."""

    def _send_json(self, status_code: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:
        self._send_json(200, {"ok": True})

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        params = urllib.parse.parse_qs(parsed.query)

        if path == "/api/health":
            self._send_json(
                200,
                {
                    "status": "online",
                    "agente": "CockpitBridge",
                    "agentes_ativos": ALL_AGENTS,
                    "templates": list(CONTRACT_TEMPLATES.keys()),
                    "projeto_ativo": PROJECT_STATE,
                },
            )
            return
        if path == "/api/projeto/estado":
            self._send_json(200, {"status": "ok", "projeto": PROJECT_STATE})
            return
        from tools.joaquim_bridge_routes import handle_joaquim_get
        _jq_get = handle_joaquim_get(path)
        if _jq_get is not None:
            self._send_json(_jq_get[0], _jq_get[1])
            return

        if path.startswith("/api/joaquim/rascunhos"):
            self._send_json(200, _fetch_contract_drafts_from_supabase())
            return
        if path.startswith("/api/agentes/contexto"):
            self._send_json(200, _load_agents_and_knowledge_summary())
            return
        if path == "/api/ohana/handoff":
            lead_nome = (params.get("lead_nome") or [PROJECT_STATE["nome_projeto"]])[0]
            qsa_conferido = (params.get("qsa_conferido") or ["true"])[0].lower() == "true"
            exigir_socio = not qsa_conferido
            resumo = (
                f"Ohana concluiu triagem comercial de {lead_nome}; "
                f"encaminhamento para Erico (Passos 1-2) e Joaquim liberado."
            )
            self._send_json(
                200,
                {
                    "status": "handoff_registrado",
                    "agente": "Ohana",
                    "lead_nome": lead_nome,
                    "qsa_conferido": qsa_conferido,
                    "exigir_procuracao_ou_socio": exigir_socio,
                    "proximos_agentes": ["erico", "joaquim"],
                    "resumo_executivo": resumo,
                },
            )
            return
        if path == "/api/erico/auditar":
            empresa_nome = (params.get("empresa_nome") or [PROJECT_STATE["nome_projeto"]])[0]
            regime = (params.get("regime_tributario") or ["Lucro Presumido / Transição 2026"])[0]
            divergencia = (params.get("divergencia_bancaria") or ["true"])[0].lower() == "true"
            parecer = {
                "etapa_atuacao": "PASSOS_1_E_2",
                "agente": "Erico",
                "empresa_nome": empresa_nome,
                "resumo_auditoria": {
                    "status_parecer": "APTO_COM_RESSALVAS" if divergencia else "APTO",
                    "documentos_analisados": ["DRE", "Balancete analítico", "Extratos bancários PJ", "CNDs"],
                    "pendencias_documentais": ["Validar conciliação de caixa vs. competência e certidões vigentes"],
                },
                "conciliacao_faturamento_bancaria": {
                    "faturamento_declarado_referencia": "Declarado",
                    "movimentacao_bancaria_pj_referencia": "Extrato PJ",
                    "divergencia_identificada": divergencia,
                },
                "inconsistencias_fiscais_e_reforma": {
                    "regime_tributario_observado": regime,
                    "impactos_reforma_tributaria": [
                        "Monitorar transição 2026-2033 (CBS, IBS e Imposto Seletivo) e créditos acumulados.",
                        "Referências normativas: CFC/CRCs, CPC, IBRACON, IFRS, US GAAP e ANBIMA.",
                    ],
                },
                "handoff_envelope": {
                    "liberar_proxima_etapa": True,
                    "destinos_sugeridos": ["norman", "joaquim", "ohana"],
                    "resumo_executivo_cockpit": (
                        f"Erico (Passos 1-2) auditou {empresa_nome} ({regime}) e preparou base contábil."
                    ),
                },
            }
            self._send_json(200, parecer)
            return

        self._send_json(404, {"erro": "Rota não encontrada"})

    def do_POST(self) -> None:
        content_length = int(self.headers.get("Content-Length", 0))
        raw_body = self.rfile.read(content_length).decode("utf-8") if content_length else "{}"
        data = json.loads(raw_body)

        from tools.joaquim_bridge_routes import handle_joaquim_post
        try:
            _jq_post = handle_joaquim_post(self.path, data if isinstance(data, dict) else {})
        except Exception as exc:
            self._send_json(500, {"erro": str(exc), "rota": self.path})
            return
        if _jq_post is not None:
            self._send_json(_jq_post[0], _jq_post[1])
            return

        if self.path == "/api/projeto/nomear":
            self._send_json(200, _registrar_nome_projeto_payload(data))
            return

        if self.path == "/api/projeto/atualizacao-sell-side":
            self._send_json(200, _registrar_atualizacao_sell_side(data))
            return

        if self.path == "/api/vitrine/release-gate":
            self._send_json(200, _avaliar_release_gate(data))
            return

        if self.path == "/api/ohana/handoff":
            lead_nome = data.get("lead_nome") or PROJECT_STATE["nome_projeto"]
            qsa_conferido = bool(data.get("qsa_conferido", True))
            exigir_socio = bool(data.get("exigir_procuracao_ou_socio", not qsa_conferido))
            resumo = (
                f"Ohana concluiu triagem comercial de {lead_nome}; "
                f"encaminhamento para Erico (Passos 1-2) e Joaquim liberado."
            )
            self._send_json(
                200,
                {
                    "status": "handoff_registrado",
                    "agente": "Ohana",
                    "lead_nome": lead_nome,
                    "qsa_conferido": qsa_conferido,
                    "exigir_procuracao_ou_socio": exigir_socio,
                    "proximos_agentes": ["erico", "joaquim"],
                    "resumo_executivo": resumo,
                },
            )
            return

        if self.path == "/api/erico/auditar":
            empresa_nome = data.get("empresa_nome") or PROJECT_STATE["nome_projeto"]
            regime = data.get("regime_tributario") or "Lucro Presumido / Transição 2026"
            divergencia = bool(data.get("divergencia_bancaria", True))
            documentos = data.get("documentos_analisados") or [
                "DRE",
                "Balancete analítico",
                "Extratos bancários PJ",
                "CNDs",
            ]
            parecer = {
                "etapa_atuacao": "PASSOS_1_E_2",
                "agente": "Erico",
                "empresa_nome": empresa_nome,
                "resumo_auditoria": {
                    "status_parecer": "APTO_COM_RESSALVAS" if divergencia else "APTO",
                    "documentos_analisados": documentos,
                    "pendencias_documentais": data.get("pendencias_documentais")
                    or ["Validar conciliação de caixa vs. competência e certidões vigentes"],
                },
                "conciliacao_faturamento_bancaria": {
                    "faturamento_declarado_referencia": data.get("faturamento_declarado") or "Declarado",
                    "movimentacao_bancaria_pj_referencia": data.get("movimentacao_pj") or "Extrato PJ",
                    "divergencia_identificada": divergencia,
                },
                "inconsistencias_fiscais_e_reforma": {
                    "regime_tributario_observado": regime,
                    "impactos_reforma_tributaria": [
                        "Monitorar transição 2026-2033 (CBS, IBS e Imposto Seletivo) e créditos acumulados.",
                        "Referências normativas: CFC/CRCs, CPC, IBRACON, IFRS, US GAAP e ANBIMA.",
                    ],
                },
                "handoff_envelope": {
                    "liberar_proxima_etapa": True,
                    "destinos_sugeridos": ["norman", "joaquim", "ohana"],
                    "resumo_executivo_cockpit": (
                        f"Erico (Passos 1-2) auditou {empresa_nome} ({regime}) e preparou base contábil."
                    ),
                },
            }
            self._send_json(200, parecer)
            return

        if self.path == "/api/norman/normalizar-ebitda":
            empresa_nome = data.get("empresa_nome") or PROJECT_STATE["nome_projeto"]
            ebitda_rep = float(data.get("ebitda_reportado") or 0.0)
            adicoes = float(data.get("total_adicoes") or 0.0)
            deducoes = float(data.get("total_deducoes") or 0.0)
            ebitda_norm = round(ebitda_rep + adicoes - deducoes, 2)
            pct_ajuste = round(((adicoes + deducoes) / ebitda_rep * 100.0), 2) if ebitda_rep else 0.0
            self._send_json(
                200,
                {
                    "agente": "Norman",
                    "empresa_nome": empresa_nome,
                    "ebitda_reportado": ebitda_rep,
                    "total_adicoes": adicoes,
                    "total_deducoes": deducoes,
                    "ebitda_normalizado": ebitda_norm,
                    "percentual_ajustes_sobre_reportado": pct_ajuste,
                    "alerta_escrutinio_qoe": pct_ajuste > 40.0,
                    "referencia_regulatoria": "Resolução CVM 156/2022 e Quality of Earnings (QoE)",
                },
            )
            return

        if self.path == "/api/vanessa/avaliar-valuation":
            empresa_alvo = data.get("empresa_alvo") or PROJECT_STATE["nome_projeto"]
            ebitda_base = float(data.get("ebitda_base") or 0.0)
            multiplo = float(data.get("multiplo_ev_ebitda") or 4.5)
            ganho_melhoria_pct = float(data.get("ganho_melhoria_pct") or 25.0)
            divida_liquida = float(data.get("divida_liquida") or 0.0)
            ev_atual = round(ebitda_base * multiplo, 2)
            eq_atual = round(ev_atual - divida_liquida, 2)
            eq_ideal = round(eq_atual * (1.0 + ganho_melhoria_pct / 100.0), 2)
            self._send_json(
                200,
                {
                    "agente": "Vanessa",
                    "etapa_fluxo": "Etapa 3 - Valuation & Infomemo",
                    "empresa_alvo": empresa_alvo,
                    "cenario_atual": {"ebitda": ebitda_base, "ev": ev_atual, "equity_value": eq_atual},
                    "modelagem_ideal": {
                        "ganho_percentual": ganho_melhoria_pct,
                        "equity_value_potencial": eq_ideal,
                        "delta_valuation": round(eq_ideal - eq_atual, 2),
                    },
                },
            )
            return

        if self.path == "/api/rafaela/gerar-documentos":
            nome_proj = (data.get("nome_projeto") or PROJECT_STATE["nome_projeto"]).strip() or "Projeto Sem Nome"
            swot_data = data.get("swot") or {
                "forcas": ["Posição consolidada no nicho"],
                "oportunidades": ["Expansão via M&A e ganho de margem"],
                "fraquezas_e_pre_diagnostico": [
                    {
                        "fraqueza": "Dependência operacional inicial",
                        "pre_diagnostico_melhoria": "Estruturar governança e rotinas antes do data room",
                    }
                ],
                "ameacas_e_pre_diagnostico": [
                    {
                        "ameaca": "Sensibilidade a juros e transição tributária",
                        "pre_diagnostico_melhoria": (
                            "Simular cen?rios base e alternativo com respaldo cont?bil/jur?dico"
                        ),
                    }
                ],
            }
            pptx_path = gerar_teaser_pptx(nome_proj, swot_data, OUTPUT_DIR)
            self._send_json(
                200,
                {
                    "status": "teaser_gerado",
                    "agente": "Rafaela",
                    "nome_projeto": nome_proj,
                    "pptx_path": str(pptx_path.resolve()),
                    "swot": swot_data,
                },
            )
            return

        if self.path == "/api/rafaela/exportar-pdf":
            nome_proj = (data.get("nome_projeto") or PROJECT_STATE["nome_projeto"]).strip() or "Projeto Sem Nome"
            safe_name = (
                "".join(ch if ch.isalnum() or ch in ("-", "_") else "_" for ch in nome_proj).strip("_")
                or "Projeto"
            )
            pdf_path = OUTPUT_DIR / f"Teaser_{safe_name}.pdf"
            OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
            pdf_path.write_text(f"PDF_TEASER_CEGO|{nome_proj}", encoding="utf-8")
            self._send_json(
                200,
                {
                    "status": "pdf_exportado",
                    "agente": "Rafaela",
                    "nome_projeto": nome_proj,
                    "pdf_path": str(pdf_path.resolve()),
                },
            )
            return

        if self.path == "/api/maris/match-buy-side":
            nome_proj = data.get("nome_projeto") or PROJECT_STATE["nome_projeto"]
            prontos = int(data.get("vitrine_negocios_prontos", PROJECT_STATE["vitrine_negocios_prontos"]))
            varredura = bool(data.get("varredura_24h", True))
            self._send_json(200, avaliar_match_buy_side(nome_proj, prontos, varredura))
            return

        if self.path in ("/api/consigliere/acao-conselho", "/api/consigliere/vdr-loi-spa"):
            nome_proj = data.get("nome_projeto") or PROJECT_STATE["nome_projeto"]
            acao = data.get("acao") or "aceitar"
            obs = data.get("observacao_ajustada") or ""
            self._send_json(200, processar_acao_consigliere(nome_proj, acao, obs))
            return

        if self.path == "/api/joaquim/auditar":
            result = audit_edited_contract(
                contract_text=data.get("conteudo_markdown", ""),
                tipo_documento=data.get("tipo_documento", "MANDATO_INTERMEDIACAO"),
                human_override=bool(data.get("ressalva_humana", False)),
            )
            self._send_json(200, result)
            return

        if self.path == "/api/joaquim/gerar-documentos":
            tipo = data.get("tipo_documento", "MANDATO_INTERMEDIACAO")
            texto = data.get("conteudo_markdown", "")
            override = bool(data.get("ressalva_humana", False))
            footer_addr = data.get("endereco_rodape")

            audit = audit_edited_contract(texto, tipo, human_override=override)
            if not audit["aprovado_definitivo"]:
                self._send_json(422, {"erro": "Documento pendente de aprovação jurídica.", "auditoria": audit})
                return

            OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
            stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            base_name = f"{tipo.lower()}_{stamp}"
            docx_file = OUTPUT_DIR / f"{base_name}.docx"
            pdf_file = OUTPUT_DIR / f"{base_name}.pdf"

            generate_contract_docx(
                markdown_content=texto,
                output_path=str(docx_file),
                footer_address=footer_addr,
            )
            convert_approved_docx_to_pdf(
                docx_path=str(docx_file),
                pdf_output_path=str(pdf_file),
                is_approved=True,
            )

            supabase_res = _persist_contract_draft_to_supabase({
                "tipo_documento": tipo,
                "etapa_fluxo": data.get("etapa_fluxo") or "emissao_oficial",
                "titulo_documento": data.get("titulo_documento") or f"{tipo} - {stamp}",
                "conteudo_markdown": texto,
                "variaveis_json": data.get("variaveis_json") or {},
                "status_fluxo": "aprovado_definitivo",
                "apontamentos_juridicos": audit.get("apontamentos_legais", []),
                "ressalva_humana_ativa": bool(audit.get("ressalva_humana_ativa", override)),
                "docx_path": str(docx_file.resolve()),
                "pdf_path": str(pdf_file.resolve()),
                "exige_icp_brasil": bool(data.get("exige_icp_brasil", tipo != "NDA_CONFIDENCIALIDADE")),
            })

            self._send_json(
                200,
                {
                    "status": "gerado_com_sucesso",
                    "supabase": supabase_res,
                    "docx_path": str(docx_file.resolve()),
                    "pdf_path": str(pdf_file.resolve()),
                    "auditoria": audit,
                },
            )
            return

        if self.path == "/api/joaquim/preparar-d4sign":
            tipo = data.get("tipo_documento", "MANDATO_INTERMEDIACAO")
            exige_icp = bool(data.get("exige_icp_brasil", tipo != "NDA_CONFIDENCIALIDADE"))
            pacote_d4sign = {
                "status": "pronto_para_envio_d4sign",
                "provedor": "D4Sign",
                "modalidade_assinatura": (
                    "ICP-Brasil (Assinatura Eletrônica Qualificada)"
                    if exige_icp
                    else "D4Sign Avançada (Trilha Auditável + IP/Timestamp)"
                ),
                "fundamento_legal": "MP n. 2.200-2/2001, Lei n. 14.063/2020 e LGPD (Lei n. 13.709/2018)",
                "tipo_documento": tipo,
                "titulo_documento": data.get("titulo_documento") or tipo,
                "pdf_path": data.get("pdf_path"),
                "signatarios": data.get("signatarios")
                or ["Contratante / Sócio Administrador", "Business Brokers Assessoria Empresarial Ltda."],
            }
            self._send_json(200, pacote_d4sign)
            return

        self._send_json(404, {"erro": "Rota não encontrada"})


def run_bridge(port: int = 8765) -> None:
    server = ThreadingHTTPServer(("127.0.0.1", port), CockpitBridgeHandler)
    print(f"Business Brokers Cockpit Bridge ativo em http://127.0.0.1:{port}")
    server.serve_forever()


if __name__ == "__main__":
    run_bridge()
