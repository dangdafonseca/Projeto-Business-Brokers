from pathlib import Path
import json


def test_maris_matchmaker_24h_and_vitrine_gate():
    root = Path(__file__).resolve().parent.parent
    assert not (root / "meu-agente-harness" / "agents" / "maria").exists()

    maris_dir = root / "meu-agente-harness" / "agents" / "maris"
    for fname in ["PROMPT.md", "RULES.md", "schema.json", "examples.json"]:
        fpath = maris_dir / fname
        assert fpath.exists(), f"Ficheiro ausente para Maris: {fname}"
        content = fpath.read_text(encoding="utf-8-sig")
        assert content.strip()
        assert "maria" not in content.lower()

    base_txt = (root / "meu-agente-harness" / "knowledge" / "contabil_tributario_anbima_base.md").read_text(
        encoding="utf-8-sig"
    )
    assert "24h" in base_txt and "Vitrine" in base_txt and "Match Score" in base_txt

    bridge_txt = (root / "tools" / "cockpit_bridge.py").read_text(encoding="utf-8-sig")
    cockpit_txt = (root / "cockpit.html").read_text(encoding="utf-8-sig")
    assert "/api/maris/match-buy-side" in bridge_txt and "avaliar_match_buy_side" in bridge_txt
    assert "Maris" in cockpit_txt

    schema = json.loads((maris_dir / "schema.json").read_text(encoding="utf-8-sig"))
    assert "governanca_vitrine_24h" in schema.get("properties", {})
    assert "matches_compradores" in schema.get("properties", {})
    assert "abordagens_anonimas" in schema.get("properties", {})
