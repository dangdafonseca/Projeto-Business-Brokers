"""Motor de geração de contratos Word (.docx) no padrão visual Business Brokers."""

import os
import re
from pathlib import Path
from typing import Dict, Optional

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Cm, Inches, Pt, RGBColor

_CANDIDATE_LOGOS = [
    Path("assets/logo BBB docs.png"),
    Path("assets/logo_bbb.png"),
]
DEFAULT_LOGO_PATH = next((p for p in _CANDIDATE_LOGOS if p.exists()), _CANDIDATE_LOGOS[0])
DEFAULT_FOOTER_ADDRESS = (
    "Business Brokers Assessoria Empresarial Ltda. | "
    "Belo Horizonte — Minas Gerais | www.businessbrokers.com.br"
)


def _add_page_number_fields(run) -> None:
    """Insere campo XML dinâmico de numeração de página no rodapé do Word."""
    fld_char_begin = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls("w"))
    instr_text = parse_xml(r'<w:instrText %s xml:space="preserve"> PAGE </w:instrText>' % nsdecls("w"))
    fld_char_sep = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls("w"))
    fld_char_end = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls("w"))
    run._r.append(fld_char_begin)
    run._r.append(instr_text)
    run._r.append(fld_char_sep)
    run._r.append(fld_char_end)


def _add_numpages_fields(run) -> None:
    """Insere campo XML dinâmico do total de páginas no rodapé do Word."""
    fld_char_begin = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls("w"))
    instr_text = parse_xml(r'<w:instrText %s xml:space="preserve"> NUMPAGES </w:instrText>' % nsdecls("w"))
    fld_char_sep = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls("w"))
    fld_char_end = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls("w"))
    run._r.append(fld_char_begin)
    run._r.append(instr_text)
    run._r.append(fld_char_sep)
    run._r.append(fld_char_end)


def _add_bottom_border(paragraph, color_hex: str = "CBD5E1") -> None:
    """Adiciona linha divisória discreta no cabeçalho institucional."""
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'<w:bottom w:val="single" w:sz="6" w:space="4" w:color="{color_hex}"/>'
        f"</w:pBdr>"
    )
    p_pr.append(p_bdr)


def _add_top_border(paragraph, color_hex: str = "CBD5E1") -> None:
    """Adiciona linha divisória discreta no rodapé institucional."""
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="6" w:space="4" w:color="{color_hex}"/>'
        f"</w:pBdr>"
    )
    p_pr.append(p_bdr)


def render_placeholders(template_text: str, variables: Dict[str, str]) -> str:
    """Substitui placeholders {{CHAVE}} pelos valores aprovados no Cockpit."""
    rendered = template_text
    for key, value in variables.items():
        token = f"{{{{{key.strip()}}}}}"
        rendered = rendered.replace(token, str(value))
    return rendered


def _append_formatted_runs(paragraph, text: str, base_size_pt: int = 11) -> None:
    """Converte trechos em **negrito** do Markdown para runs Cambria 11 no Word."""
    tokens = re.split(r"(\*\*.*?\*\*)", text)
    for token in tokens:
        if not token:
            continue
        is_bold = token.startswith("**") and token.endswith("**") and len(token) > 4
        clean_text = token[2:-2] if is_bold else token
        run = paragraph.add_run(clean_text)
        run.font.name = "Cambria"
        run.font.size = Pt(base_size_pt)
        run.bold = is_bold
        run.font.color.rgb = RGBColor(15, 23, 42)


def generate_contract_docx(
    markdown_content: str,
    output_path: str,
    variables: Optional[Dict[str, str]] = None,
    logo_path: Optional[str] = None,
    footer_address: Optional[str] = None,
) -> str:
    """
    Gera documento .docx oficial da Business Brokers:
    - Fonte Cambria corpo 11 pt
    - Margens Moderadas (Superior/Inferior: 2,54 cm; Esquerda/Direita: 1,91 cm)
    - Logomarca Business Brokers no cabeçalho
    - Endereço institucional + Página X de Y no rodapé
    """
    doc = Document()

    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Cambria"
    normal_style.font.size = Pt(11)
    normal_style.font.color.rgb = RGBColor(15, 23, 42)
    normal_style.paragraph_format.line_spacing = 1.15
    normal_style.paragraph_format.space_after = Pt(6)

    section = doc.sections[0]
    section.top_margin = Cm(2.54)
    section.bottom_margin = Cm(2.54)
    section.left_margin = Cm(1.91)
    section.right_margin = Cm(1.91)
    section.header_distance = Cm(1.25)
    section.footer_distance = Cm(1.25)

    header = section.header
    header_para = header.paragraphs[0]
    header_para.alignment = WD_ALIGN_PARAGRAPH.LEFT
    _add_bottom_border(header_para)

    if logo_path:
        resolved_logo = Path(logo_path)
    else:
        resolved_logo = next((p for p in _CANDIDATE_LOGOS if p.exists()), DEFAULT_LOGO_PATH)
    if resolved_logo.exists():
        logo_run = header_para.add_run()
        logo_run.add_picture(str(resolved_logo), width=Inches(1.85))
    else:
        fallback_run = header_para.add_run("BUSINESS BROKERS | ASSESSORIA EM M&A")
        fallback_run.font.name = "Cambria"
        fallback_run.font.size = Pt(11)
        fallback_run.bold = True

    footer = section.footer
    footer_para = footer.paragraphs[0]
    footer_para.alignment = WD_ALIGN_PARAGRAPH.LEFT
    _add_top_border(footer_para)

    resolved_address = footer_address or os.getenv("BB_FOOTER_ADDRESS") or DEFAULT_FOOTER_ADDRESS
    addr_run = footer_para.add_run(f"{resolved_address}   |   Página ")
    addr_run.font.name = "Cambria"
    addr_run.font.size = Pt(8.5)
    addr_run.font.color.rgb = RGBColor(71, 85, 105)

    page_run = footer_para.add_run()
    page_run.font.name = "Cambria"
    page_run.font.size = Pt(8.5)
    page_run.font.color.rgb = RGBColor(71, 85, 105)
    _add_page_number_fields(page_run)

    of_run = footer_para.add_run(" de ")
    of_run.font.name = "Cambria"
    of_run.font.size = Pt(8.5)
    of_run.font.color.rgb = RGBColor(71, 85, 105)

    total_run = footer_para.add_run()
    total_run.font.name = "Cambria"
    total_run.font.size = Pt(8.5)
    total_run.font.color.rgb = RGBColor(71, 85, 105)
    _add_numpages_fields(total_run)

    final_text = render_placeholders(markdown_content, variables or {})

    for raw_line in final_text.splitlines():
        line = raw_line.strip()
        if not line:
            continue

        if line.startswith("# "):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(6)
            p.paragraph_format.space_after = Pt(12)
            run = p.add_run(line[2:].strip())
            run.font.name = "Cambria"
            run.font.size = Pt(13)
            run.bold = True
            run.font.color.rgb = RGBColor(11, 75, 79)
        elif line.startswith("## "):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.space_before = Pt(10)
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.keep_with_next = True
            run = p.add_run(line[3:].strip())
            run.font.name = "Cambria"
            run.font.size = Pt(11)
            run.bold = True
            run.font.color.rgb = RGBColor(11, 75, 79)
        elif line.startswith("___"):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(14)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.keep_with_next = True
            run = p.add_run(line)
            run.font.name = "Cambria"
            run.font.size = Pt(11)
        else:
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            p.paragraph_format.line_spacing = 1.15
            p.paragraph_format.space_after = Pt(6)
            _append_formatted_runs(p, line, base_size_pt=11)

    out_file = Path(output_path)
    out_file.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(out_file))
    return str(out_file)

