"""Ponte HTTP local entre o Cockpit Admin (cockpit.html) e o motor DOCX/PDF do Joaquim."""

import json
from datetime import datetime
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

from tools.contract_auditor_and_pdf import audit_edited_contract, convert_approved_docx_to_pdf
from tools.contract_generator import generate_contract_docx
from tools.contract_templates import CONTRACT_TEMPLATES

OUTPUT_DIR = Path("output_contratos")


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
            self._send_json(200, {"status": "online", "agente": "Joaquim", "templates": list(CONTRACT_TEMPLATES.keys())})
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

            self._send_json(
                200,
                {
                    "status": "gerado_com_sucesso",
                    "docx_path": str(docx_file.resolve()),
                    "pdf_path": str(pdf_file.resolve()),
                    "auditoria": audit,
                },
            )
            return

        self._send_json(404, {"erro": "Rota não encontrada"})


def run_bridge(port: int = 8765) -> None:
    server = HTTPServer(("127.0.0.1", port), CockpitBridgeHandler)
    print(f"Joaquim Cockpit Bridge ativo em http://127.0.0.1:{port}")
    server.serve_forever()


if __name__ == "__main__":
    run_bridge()
