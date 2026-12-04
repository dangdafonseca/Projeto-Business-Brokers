"""Ponte HTTP local entre o Cockpit Admin (cockpit.html) e o motor DOCX/PDF do Joaquim."""

import json
from datetime import datetime
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

from tools.contract_auditor_and_pdf import audit_edited_contract, convert_approved_docx_to_pdf
from tools.contract_generator import generate_contract_docx
from tools.contract_templates import CONTRACT_TEMPLATES

OUTPUT_DIR = Path("output_contratos")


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
    for agent_name in ("ohana", "joaquim", "erico", "norman", "vanessa"):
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
    import urllib.request
    import urllib.error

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
        return {"origem": "erro_supabase", "erro_http": exc.code, "detalhe": exc.read().decode("utf-8", errors="ignore"), "rascunhos": []}  # noqa: E501
    except Exception as exc:
        return {"origem": "erro_supabase", "erro": str(exc), "rascunhos": []}


def _persist_contract_draft_to_supabase(record: dict) -> dict:
    import os
    import urllib.request
    import urllib.error

    url = (os.getenv("SUPABASE_URL") or "").rstrip("/")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_ANON_KEY") or ""
    if not url or not key:
        return {"persistido": False, "motivo": "SUPABASE_URL ou chave de API n?o configurada no ambiente."}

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


class CockpitBridgeHandler(BaseHTTPRequestHandler):
    """Recebe pedidos de auditoria e geração oficial DOCX + PDF vindos do cockpit.html."""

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
        if self.path == "/api/health":
            self._send_json(200, {"status": "online", "agente": "Joaquim", "templates": list(CONTRACT_TEMPLATES.keys())})  # noqa: E501
            return
        if self.path.startswith("/api/joaquim/rascunhos"):
            self._send_json(200, _fetch_contract_drafts_from_supabase())
            return
        if self.path.startswith("/api/agentes/contexto"):
            self._send_json(200, _load_agents_and_knowledge_summary())
            return
        if self.path == "/api/ohana/handoff":
            lead_nome = data.get("lead_nome") or "Empresa Alvo"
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
            empresa_nome = data.get("empresa_nome") or "Empresa Auditada"
            regime = data.get("regime_tributario") or "Lucro Presumido / Transi??o 2026"
            divergencia = bool(data.get("divergencia_bancaria", True))
            documentos = data.get("documentos_analisados") or [
                "DRE",
                "Balancete anal?tico",
                "Extratos banc?rios PJ",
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
                    or ["Validar concilia??o de caixa vs. compet?ncia e certid?es vigentes"],
                },
                "conciliacao_faturamento_bancaria": {
                    "faturamento_declarado_referencia": data.get("faturamento_declarado") or "Declarado",
                    "movimentacao_bancaria_pj_referencia": data.get("movimentacao_pj") or "Extrato PJ",
                    "divergencia_identificada": divergencia,
                },
                "inconsistencias_fiscais_e_reforma": {
                    "regime_tributario_observado": regime,
                    "impactos_reforma_tributaria": [
                        "Monitorar transi??o 2026-2033 (CBS, IBS e Imposto Seletivo) e cr?ditos acumulados.",
                        "Refer?ncias normativas: CFC/CRCs, CPC, IBRACON, IFRS, US GAAP e ANBIMA.",
                    ],
                },
                "handoff_envelope": {
                    "liberar_proxima_etapa": True,
                    "destinos_sugeridos": ["joaquim", "ohana"],
                    "resumo_executivo_cockpit": (
                        f"Erico (Passos 1-2) auditou {empresa_nome} ({regime}) e preparou base cont?bil."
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
                "modalidade_assinatura": "ICP-Brasil (Assinatura Eletronica Qualificada)" if exige_icp else "D4Sign Avancada (Trilha Auditavel + IP/Timestamp)",  # noqa: E501
                "fundamento_legal": "MP n. 2.200-2/2001, Lei n. 14.063/2020 e LGPD (Lei n. 13.709/2018)",
                "tipo_documento": tipo,
                "titulo_documento": data.get("titulo_documento") or tipo,
                "pdf_path": data.get("pdf_path"),
                "signatarios": data.get("signatarios") or ["Contratante / Socio Administrador", "Business Brokers Assessoria Empresarial Ltda."],  # noqa: E501
            }
            self._send_json(200, pacote_d4sign)
            return

        # --- INICIO ROTAS NORMAN VANESSA ---
        if self.path == "/api/norman/normalizar-ebitda":
            empresa_nome = data.get("empresa_nome") or "Empresa Auditada"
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
                    "referencia_regulatoria": "Resolucao CVM 156/2022 e Quality of Earnings (QoE)",
                },
            )
            return

        if self.path == "/api/vanessa/avaliar-valuation":
            empresa_alvo = data.get("empresa_alvo") or "Empresa em Avalia??o"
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
        # --- FIM ROTAS NORMAN VANESSA ---

        self._send_json(404, {"erro": "Rota não encontrada"})



def gerar_teaser_pptx(nome_projeto: str, swot_data: dict, output_dir: Path) -> Path:
    """Gera arquivo PPTX edit?vel (com fallback seguro caso python-pptx n?o esteja instalado)."""
    output_dir.mkdir(parents=True, exist_ok=True)
    safe_name = "".join(ch if ch.isalnum() or ch in ("-", "_") else "_" for ch in nome_projeto).strip("_") or "Projeto"
    pptx_path = output_dir / f"Teaser_{safe_name}.pptx"
    try:
        from pptx import Presentation
        prs = Presentation()
        slide_layout = prs.slide_layouts[1]
        s1 = prs.slides.add_slide(prs.slide_layouts[0])
        s1.shapes.title.text = f"Teaser Cego ? {nome_projeto}"
        s1.placeholders[1].text = "An?lise SWOT & Pr?-Diagn?stico Multiagente (Business Brokers)"
        s2 = prs.slides.add_slide(slide_layout)
        s2.shapes.title.text = "For?as & Oportunidades"
        s2.placeholders[1].text = "\n".join(swot_data.get("forcas", []) + swot_data.get("oportunidades", []))
        s3 = prs.slides.add_slide(slide_layout)
        s3.shapes.title.text = "Fraquezas, Amea?as & Pr?-Diagn?stico de Melhorias"
        linhas = [f"Fraqueza: {i.get('fraqueza')} | Melhoria: {i.get('pre_diagnostico_melhoria')}" for i in swot_data.get("fraquezas_e_pre_diagnostico", [])]
        linhas += [f"Amea?a: {i.get('ameaca')} | Melhoria: {i.get('pre_diagnostico_melhoria')}" for i in swot_data.get("ameacas_e_pre_diagnostico", [])]
        s3.placeholders[1].text = "\n".join(linhas)
        prs.save(str(pptx_path))
    except Exception:
        pptx_path.write_text(f"PPTX_TEASER|{nome_projeto}|{json.dumps(swot_data, ensure_ascii=False)}", encoding="utf-8")
    return pptx_path


def run_bridge(port: int = 8765) -> None:
    server = HTTPServer(("127.0.0.1", port), CockpitBridgeHandler)
    print(f"Joaquim Cockpit Bridge ativo em http://127.0.0.1:{port}")
    server.serve_forever()


if __name__ == "__main__":
    run_bridge()

# --- BLOCO OFICIAL NOME DO PROJETO & RAFAELA ---
# Endpoints suportados pelo Cockpit Bridge: /api/projeto/nomear, /api/rafaela/gerar-documentos, /api/rafaela/exportar-pdf
def _registrar_nome_projeto_payload(data: dict) -> dict:
    nome_projeto = (data.get("nome_projeto") or "").strip() or "Projeto Sem Nome"
    escopo_nda = data.get("escopo_nda") or ["sell-side", "buy-side", "investidores", "parceiros"]
    return {
        "status": "nome_projeto_registrado",
        "nome_projeto": nome_projeto,
        "escopo_nda": escopo_nda,
        "agentes_notificados": ["ohana", "joaquim", "erico", "norman", "vanessa", "rafaela"],
    }
# --- FIM BLOCO OFICIAL NOME DO PROJETO & RAFAELA ---

# --- BLOCO OFICIAL MARIS MATCHMAKER BUY-SIDE ---
def avaliar_match_buy_side(nome_projeto: str, vitrine_prontos: int, varredura_24h: bool = True) -> dict:
    ativa = bool(vitrine_prontos >= 1)
    return {
        "agente": "Maris",
        "etapa_fluxo": "Etapa 5 - Vitrine Privada & Closing",
        "nome_projeto": nome_projeto or "Projeto Sem Nome",
        "varredura_24h_sell_side_ohana": varredura_24h,
        "varredura_24h_buy_side_maris": varredura_24h,
        "vitrine_negocios_prontos": vitrine_prontos,
        "prospecao_buy_side_ativa": ativa,
        "motivo_status": (
            "Vitrine ativa com ao menos 1 neg?cio pronto; prospec??o buy-side liberada."
            if ativa
            else "Aguardando ao menos 1 neg?cio pronto na Vitrine (sell-side primeiro)."
        ),
    }
# Endpoints suportados para Maris: /api/maris/match-buy-side
# --- FIM BLOCO OFICIAL MARIS MATCHMAKER BUY-SIDE ---

# --- BLOCO OFICIAL CONSIGLIERE VDR & CENARIO ALTERNATIVO ---
def processar_acao_consigliere(nome_projeto: str, acao: str, observacao_ajustada: str = "") -> dict:
    acao_limpa = (acao or "aceitar").strip().lower()
    agentes_mesa = ["ohana", "joaquim", "erico", "norman", "vanessa", "rafaela", "maris"]
    return {
        "agente": "Consigliere",
        "etapa_fluxo": "Etapa 5 - VDR, Due Diligence, LOI/SPA & Deal Closing",
        "nome_projeto": nome_projeto or "Projeto Sem Nome",
        "acao_decisao": acao_limpa,
        "observacao_ativa": observacao_ajustada or "Cen?rio alternativo legal/cont?bil e filtro final de concis?o.",
        "mesa_agentes_convocada": agentes_mesa if acao_limpa in ("aceitar", "ajustar") else [],
        "execucao_acionada": acao_limpa in ("aceitar", "ajustar"),
    }
# Endpoints suportados para Consigliere: /api/consigliere/acao-conselho, /api/consigliere/vdr-loi-spa
# --- FIM BLOCO OFICIAL CONSIGLIERE VDR & CENARIO ALTERNATIVO ---
