from pathlib import Path
import json


def test_rafaela_pptx_swot_and_nome_projeto():
    root = Path(__file__).resolve().parent.parent
    rafaela_dir = root / "meu-agente-harness" / "agents" / "rafaela"
    for fname in ["PROMPT.md", "RULES.md", "schema.json", "examples.json"]:
        fpath = rafaela_dir / fname
        assert fpath.exists(), f"Ficheiro ausente para Rafaela: {fname}"
        assert fpath.read_text(encoding="utf-8-sig").strip()

    base_txt = (root / "meu-agente-harness" / "knowledge" / "contabil_tributario_anbima_base.md").read_text(
        encoding="utf-8-sig"
    )
    assert "PPTX" in base_txt and "SWOT" in base_txt and "pr?-diagn?stico de melhorias" in base_txt.lower()

    bridge_txt = (root / "tools" / "cockpit_bridge.py").read_text(encoding="utf-8-sig")
    cockpit_txt = (root / "cockpit.html").read_text(encoding="utf-8-sig")
    assert "/api/projeto/nomear" in bridge_txt
    assert "gerar_teaser_pptx" in bridge_txt
    assert "nome-projeto-sellside" in cockpit_txt
    assert "PPTX" in cockpit_txt and "PDF" in cockpit_txt

    schema = json.loads((rafaela_dir / "schema.json").read_text(encoding="utf-8-sig"))
    assert "nome_projeto" in schema.get("properties", {})
    assert "analise_swot" in schema.get("properties", {})
    assert "formato_saida_teaser" in schema.get("properties", {})
