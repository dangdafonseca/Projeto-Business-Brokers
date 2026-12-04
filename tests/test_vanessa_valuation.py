from pathlib import Path
import json


def test_vanessa_valuation_and_veronica_renamed():
    root = Path(__file__).resolve().parent.parent
    assert not (root / "meu-agente-harness" / "agents" / "veronica").exists()

    vanessa_dir = root / "meu-agente-harness" / "agents" / "vanessa"
    for fname in ["PROMPT.md", "RULES.md", "schema.json", "examples.json"]:
        fpath = vanessa_dir / fname
        assert fpath.exists(), f"Ficheiro ausente para Vanessa: {fname}"
        content = fpath.read_text(encoding="utf-8-sig")
        assert content.strip()
        assert "veronica" not in content.lower() and "ver?nica" not in content.lower()

    base_txt = (root / "meu-agente-harness" / "knowledge" / "contabil_tributario_anbima_base.md").read_text(
        encoding="utf-8-sig"
    )
    assert "FCD" in base_txt and "Damodaran" in base_txt and "Rules of Thumb" in base_txt
    assert "veronica" not in base_txt.lower() and "ver?nica" not in base_txt.lower()

    bridge_txt = (root / "tools" / "cockpit_bridge.py").read_text(encoding="utf-8-sig")
    cockpit_txt = (root / "cockpit.html").read_text(encoding="utf-8-sig")
    assert "/api/vanessa/avaliar-valuation" in bridge_txt
    assert "Vanessa" in cockpit_txt

    schema = json.loads((vanessa_dir / "schema.json").read_text(encoding="utf-8-sig"))
    assert "cenario_atual" in schema.get("properties", {})
    assert "modelagem_ideal_plano_melhoria" in schema.get("properties", {})
    assert "valuation_range" in schema.get("properties", {})
