from pathlib import Path
import json


def test_consigliere_vdr_filtro_cenario_alternativo_e_cockpit():
    root = Path(__file__).resolve().parent.parent
    assert not (root / "meu-agente-harness" / "agents" / "celso").exists()

    consigliere_dir = root / "meu-agente-harness" / "agents" / "consigliere"
    for fname in ["PROMPT.md", "RULES.md", "schema.json", "examples.json"]:
        fpath = consigliere_dir / fname
        assert fpath.exists(), f"Ficheiro ausente para Consigliere: {fname}"
        content = fpath.read_text(encoding="utf-8-sig")
        assert content.strip()
        assert "celso" not in content.lower()

    base_txt = (root / "meu-agente-harness" / "knowledge" / "contabil_tributario_anbima_base.md").read_text(
        encoding="utf-8-sig"
    )
    assert "VDR" in base_txt and "Cen?rio Alternativo" in base_txt and "Filtro Final" in base_txt

    bridge_txt = (root / "tools" / "cockpit_bridge.py").read_text(encoding="utf-8-sig")
    cockpit_txt = (root / "cockpit.html").read_text(encoding="utf-8-sig")
    assert "/api/consigliere/acao-conselho" in bridge_txt and "processar_acao_consigliere" in bridge_txt
    assert "consigliere-card" in cockpit_txt and "Aceitar" in cockpit_txt and "Rejeitar" in cockpit_txt

    schema = json.loads((consigliere_dir / "schema.json").read_text(encoding="utf-8-sig"))
    assert "vdr_dd_loi_spa" in schema.get("properties", {})
    assert "cenario_alternativo" in schema.get("properties", {})
    assert "conselho_cockpit" in schema.get("properties", {})
