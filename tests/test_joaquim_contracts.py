"""Testes automatizados do Agente Joaquim, gerador DOCX (Cambria 11), auditoria e PDF."""

from pathlib import Path

import pytest
from docx import Document
from docx.shared import Cm, Pt

from tools.contract_auditor_and_pdf import audit_edited_contract, convert_approved_docx_to_pdf
from tools.contract_generator import generate_contract_docx, render_placeholders
from tools.contract_templates import get_template_bundle


def test_mandato_template_includes_50pct_retainer_credit_and_placeholders():
    bundle = get_template_bundle("MANDATO_INTERMEDIACAO")
    assert "50%" in bundle["conteudo_markdown"]
    assert "{{RETAINER_FEE_VALOR}}" in bundle["conteudo_markdown"]
    assert "{{SUCCESS_FEE_PERCENTUAL}}" in bundle["conteudo_markdown"]
    assert len(bundle["campos_variaveis"]) >= 10


def test_generate_docx_cambria_11_and_moderate_margins(tmp_path: Path):
    bundle = get_template_bundle("NDA_CONFIDENCIALIDADE")
    vars_map = {
        "PARTE_REVELADORA_RAZAO": "Empresa Alvo Ltda.",
        "PARTE_REVELADORA_CNPJ": "12.345.678/0001-90",
        "PARTE_REVELADORA_ENDERECO": "Av. Afonso Pena, 1500, Belo Horizonte/MG",
        "PARTE_REVELADORA_REPRESENTANTE": "João da Silva",
        "PARTE_RECEPTORA_RAZAO": "Investidor Capital Ltda.",
        "PARTE_RECEPTORA_DOC": "98.765.432/0001-10",
        "PARTE_RECEPTORA_ENDERECO": "Av. Paulista, 1000, São Paulo/SP",
        "PARTE_RECEPTORA_REPRESENTANTE": "Maria Oliveira",
        "PRAZO_SIGILO_ANOS": "5",
        "MULTA_PENAL_VALOR": "R$ 250.000,00",
        "FORO_CIDADE_UF": "Belo Horizonte/MG",
        "DATA_EXTENSO": "03 de dezembro de 2026",
    }
    out_docx = tmp_path / "nda_teste.docx"
    saved_path = generate_contract_docx(
        markdown_content=bundle["conteudo_markdown"],
        output_path=str(out_docx),
        variables=vars_map,
    )
    assert Path(saved_path).exists()

    doc = Document(saved_path)
    section = doc.sections[0]
    assert round(section.top_margin.cm, 2) == round(Cm(2.54).cm, 2)
    assert round(section.bottom_margin.cm, 2) == round(Cm(2.54).cm, 2)
    assert round(section.left_margin.cm, 2) == round(Cm(1.91).cm, 2)
    assert round(section.right_margin.cm, 2) == round(Cm(1.91).cm, 2)
    assert doc.styles["Normal"].font.name == "Cambria"
    assert doc.styles["Normal"].font.size == Pt(11)

    full_text = "\n".join(p.text for p in doc.paragraphs)
    assert "Empresa Alvo Ltda." in full_text
    assert "{{PARTE_REVELADORA_RAZAO}}" not in full_text


def test_post_edit_audit_and_pdf_generation(tmp_path: Path):
    bundle = get_template_bundle("MANDATO_INTERMEDIACAO")
    vars_map = {
        "CONTRATANTE_RAZAO": "Indústria Alfa Ltda.",
        "CONTRATANTE_CNPJ": "11.222.333/0001-44",
        "CONTRATANTE_ENDERECO": "Rua da Bahia, 1000, Belo Horizonte/MG",
        "SOCIO_ADMINISTRADOR_NOME": "Carlos Eduardo Mendes",
        "SOCIO_ADMINISTRADOR_CPF": "123.456.789-00",
        "REGIME_EXCLUSIVIDADE": "Exclusivo",
        "PRAZO_MANDATO_MESES": "12",
        "TAIL_PERIOD_MESES": "18",
        "RETAINER_FEE_VALOR": "R$ 4.500,00",
        "SUCCESS_FEE_PERCENTUAL": "6,0%",
        "SUCCESS_FEE_MINIMO": "R$ 150.000,00",
        "FORO_CIDADE_UF": "Belo Horizonte/MG",
        "DATA_EXTENSO": "03 de dezembro de 2026",
    }

    pending_audit = audit_edited_contract(bundle["conteudo_markdown"], "MANDATO_INTERMEDIACAO")
    assert pending_audit["aprovado_definitivo"] is False
    assert pending_audit["status_auditoria"] == "apontamento_juridico"

    filled_text = render_placeholders(bundle["conteudo_markdown"], vars_map)
    approved_audit = audit_edited_contract(filled_text, "MANDATO_INTERMEDIACAO")
    assert approved_audit["aprovado_definitivo"] is True
    assert approved_audit["status_auditoria"] == "aprovado_definitivo"

    out_docx = tmp_path / "mandato_aprovado.docx"
    out_pdf = tmp_path / "mandato_aprovado.pdf"
    generate_contract_docx(filled_text, str(out_docx))

    with pytest.raises(PermissionError):
        convert_approved_docx_to_pdf(str(out_docx), str(out_pdf), is_approved=False)

    pdf_result = convert_approved_docx_to_pdf(str(out_docx), str(out_pdf), is_approved=True)
    assert Path(pdf_result).exists()
    assert Path(pdf_result).stat().st_size > 0
