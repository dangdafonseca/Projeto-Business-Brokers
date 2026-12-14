"""Segunda auditoria jurídica pós-edição humana e conversão oficial DOCX -> PDF."""

import re
from pathlib import Path
from typing import Any, Dict, List

from docx import Document
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.pdfgen import canvas


def audit_edited_contract(
    contract_text: str,
    tipo_documento: str,
    human_override: bool = False,
) -> Dict[str, Any]:
    """
    Executa a segunda revisão jurídica do Joaquim após edição humana no Cockpit:
    1. Detecta placeholders {{...}} não preenchidos;
    2. Verifica presença obrigatória de conformidade LGPD (Lei 13.709/2018);
    3. Verifica validade de assinatura digital D4Sign / ICP-Brasil;
    4. Verifica preservação do abatimento de 50% do Retainer Fee no Mandato;
    5. Bloqueia cláusulas ilegais (renúncia prévia a direitos trabalhistas/tributários de terceiros).
    """
    apontamentos: List[Dict[str, str]] = []
    lower_text = contract_text.lower()

    pending_tokens = re.findall(r"\{\{[A-Z0-9_]+\}\}", contract_text)
    if pending_tokens:
        unique_tokens = ", ".join(sorted(set(pending_tokens)))
        apontamentos.append(
            {
                "severidade": "bloqueante",
                "clausula_afetada": "Campos Variáveis",
                "fundamento_legal": "Código Civil, art. 104 (Determinação do Objeto)",
                "descricao_risco": f"Existem campos variáveis não preenchidos no texto: {unique_tokens}.",
                "sugestao_correcao": "Preencha todos os campos entre chaves duplas antes de gerar o documento definitivo.",  # noqa: E501
            }
        )

    if "13.709" not in contract_text and "lgpd" not in lower_text:
        apontamentos.append(
            {
                "severidade": "alerta",
                "clausula_afetada": "Proteção de Dados Pessoais",
                "fundamento_legal": "Lei nº 13.709/2018 (LGPD), arts. 7º e 16",
                "descricao_risco": "A edição humana removeu ou omitiu referência expressa à LGPD e ao descarte seguro de dados.",  # noqa: E501
                "sugestao_correcao": "Restaurar a cláusula de conformidade com a Lei nº 13.709/2018 e dever de eliminação de dados pessoais.",  # noqa: E501
            }
        )

    if "d4sign" not in lower_text and "icp-brasil" not in lower_text and "14.063" not in contract_text:
        apontamentos.append(
            {
                "severidade": "alerta",
                "clausula_afetada": "Assinatura Eletrônica e Título Executivo",
                "fundamento_legal": "MP nº 2.200-2/2001, Lei nº 14.063/2020 e CPC art. 784, § 4º",
                "descricao_risco": "Ausência de cláusula reconhecendo a validade da assinatura digital via D4Sign / ICP-Brasil.",  # noqa: E501
                "sugestao_correcao": "Incluir cláusula expressa de reconhecimento de assinatura eletrônica D4Sign / ICP-Brasil.",  # noqa: E501
            }
        )

    if tipo_documento == "MANDATO_INTERMEDIACAO" and "50%" not in contract_text:
        apontamentos.append(
            {
                "severidade": "alerta",
                "clausula_afetada": "Cláusula de Remuneração (Retainer Fee e Success Fee)",
                "fundamento_legal": "Política Comercial e Boa-Fé Objetiva (Art. 422 CC)",
                "descricao_risco": "O abatimento de 50% dos honorários mensais (Retainer Fee) no Success Fee não consta no texto editado.",  # noqa: E501
                "sugestao_correcao": "Confirmar expressamente o crédito de 50% do Retainer Fee pago abatido do Success Fee no Closing.",  # noqa: E501
            }
        )

    illegal_patterns = [
        "renúncia prévia a direitos trabalhistas",
        "isenção total perante a receita federal",
        "dispensa de boa-fé",
    ]
    for pattern in illegal_patterns:
        if pattern in lower_text:
            apontamentos.append(
                {
                    "severidade": "bloqueante",
                    "clausula_afetada": "Responsabilidade e Sucessão Legal",
                    "fundamento_legal": "CTN art. 133, CLT art. 448-A e Código Civil art. 422",
                    "descricao_risco": f"Trecho potencialmente nulo de pleno direito detectado: '{pattern}'.",
                    "sugestao_correcao": "Substituir por cláusula de Indenização Regressiva e Escrow Account entre as partes.",  # noqa: E501
                }
            )

    has_blocking = any(item["severidade"] == "bloqueante" for item in apontamentos)
    has_warnings = len(apontamentos) > 0

    if has_blocking or (has_warnings and not human_override):
        status = "apontamento_juridico"
        approved = False
    else:
        status = "aprovado_definitivo"
        approved = True

    return {
        "status_auditoria": status,
        "aprovado_definitivo": approved,
        "pode_gerar_pdf": approved,
        "human_override_aplicado": human_override,
        "total_apontamentos": len(apontamentos),
        "apontamentos_legais": apontamentos,
    }


def _fallback_reportlab_pdf(docx_path: Path, pdf_path: Path) -> str:
    """Gera PDF limpo via ReportLab caso o Microsoft Word/docx2pdf não esteja disponível."""
    doc = Document(str(docx_path))
    c = canvas.Canvas(str(pdf_path), pagesize=A4)
    width, height = A4
    left_margin = 1.91 * cm
    right_margin = width - (1.91 * cm)
    top_y = height - (2.54 * cm)
    bottom_y = 2.54 * cm
    y = top_y

    c.setFont("Times-Bold", 10)
    c.drawString(left_margin, height - 1.4 * cm, "BUSINESS BROKERS — ASSESSORIA EM M&A")
    c.line(left_margin, height - 1.55 * cm, right_margin, height - 1.55 * cm)

    for para in doc.paragraphs:
        text = para.text.strip()
        if not text:
            continue
        is_heading = text.isupper() or text.startswith("CLÁUSULA")
        c.setFont("Times-Bold" if is_heading else "Times-Roman", 11)

        words = text.split()
        line_buf = ""
        max_width = right_margin - left_margin
        for word in words:
            candidate = f"{line_buf} {word}".strip()
            if c.stringWidth(candidate, "Times-Bold" if is_heading else "Times-Roman", 11) <= max_width:
                line_buf = candidate
            else:
                if y <= bottom_y:
                    c.showPage()
                    y = top_y
                    c.setFont("Times-Bold" if is_heading else "Times-Roman", 11)
                c.drawString(left_margin, y, line_buf)
                y -= 15
                line_buf = word
        if line_buf:
            if y <= bottom_y:
                c.showPage()
                y = top_y
                c.setFont("Times-Bold" if is_heading else "Times-Roman", 11)
            c.drawString(left_margin, y, line_buf)
            y -= 19

    c.save()
    return str(pdf_path)


def convert_approved_docx_to_pdf(
    docx_path: str,
    pdf_output_path: str,
    is_approved: bool = True,
) -> str:
    """Converte o arquivo .docx aprovado definitivamente para .pdf oficial."""
    if not is_approved:
        raise PermissionError("O documento precisa estar com status 'aprovado_definitivo' antes de gerar o PDF.")

    src = Path(docx_path)
    if not src.exists():
        raise FileNotFoundError(f"Arquivo DOCX não encontrado: {docx_path}")

    dst = Path(pdf_output_path)
    dst.parent.mkdir(parents=True, exist_ok=True)

    try:
        import os
        import subprocess
        import sys
        assert os.environ.get("SKIP_DOCX2PDF") != "1"
        subprocess.run(
            [
                sys.executable, '-c',
                ("import sys, os; sys.stdout=open(os.devnull, \"w\");"
                 " sys.stderr=open(os.devnull, \"w\");"
                 " from docx2pdf import convert; convert(sys.argv[1], sys.argv[2])"),
                str(src.resolve()), str(dst.resolve()),
            ],
            check=True,
            timeout=45,
        )
        if dst.exists():
            return str(dst)
    except Exception:
        pass

    return _fallback_reportlab_pdf(src, dst)
