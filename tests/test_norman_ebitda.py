from pathlib import Path
import json


def test_norman_agent_ebitda_knowledge_and_cockpit():
    root = Path(__file__).resolve().parent.parent
    base_txt = (root / "meu-agente-harness" / "knowledge" / "contabil_tributario_anbima_base.md").read_text(
        encoding="utf-8-sig"
    )
    norman_dir = root / "meu-agente-harness" / "agents" / "norman"
    bridge_txt = (root / "tools" / "cockpit_bridge.py").read_text(encoding="utf-8-sig")
    cockpit_txt = (root / "cockpit.html").read_text(encoding="utf-8-sig")

    for token in ["CVM", "156/2022", "Quality of Earnings", "replacement cost", "EBITDA"]:
        assert token in base_txt, f"Termo ausente na base compartilhada: {token}"

    for fname in ["PROMPT.md", "RULES.md", "schema.json", "examples.json"]:
        fpath = norman_dir / fname
        assert fpath.exists(), f"Ficheiro ausente no Norman: {fname}"
        assert fpath.read_text(encoding="utf-8-sig").strip()

    schema = json.loads((norman_dir / "schema.json").read_text(encoding="utf-8-sig"))
    assert "ebitda_normalizado" in schema.get("properties", {})
    assert "ajustes_normalizacao" in schema.get("properties", {})

    examples = json.loads((norman_dir / "examples.json").read_text(encoding="utf-8-sig"))
    assert isinstance(examples, list) and len(examples) >= 1

    assert "/api/norman/normalizar-ebitda" in bridge_txt
    assert "Norman" in cockpit_txt
