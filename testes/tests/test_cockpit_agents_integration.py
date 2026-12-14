from pathlib import Path
import json


def test_cockpit_integrates_ohana_joaquim_and_erico():
    root = Path(__file__).resolve().parent.parent
    bridge_txt = (root / "tools" / "cockpit_bridge.py").read_text(encoding="utf-8-sig")
    cockpit_txt = (root / "cockpit.html").read_text(encoding="utf-8-sig")

    for route in ["/api/agentes/contexto", "/api/ohana/handoff", "/api/erico/auditar", "/api/joaquim/auditar"]:
        assert route in bridge_txt, f"Rota ausente no cockpit_bridge.py: {route}"

    for token in ["Ohana", "Joaquim", "rico"]:
        assert token in cockpit_txt, f"Referencia ausente no cockpit.html: {token}"

    for token in ["CPA-10", "CGE", "CBS", "IBS"]:
        assert token in bridge_txt, f"Referencia ausente no cockpit_bridge.py: {token}"

    for agent in ["ohana", "joaquim", "erico"]:
        schema_file = root / "meu-agente-harness" / "agents" / agent / "schema.json"
        assert schema_file.exists(), f"Schema ausente para {agent}"
        json.loads(schema_file.read_text(encoding="utf-8-sig"))
