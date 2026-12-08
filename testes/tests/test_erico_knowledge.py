from pathlib import Path
import json


def test_erico_agent_and_shared_knowledge_exist():
    root = Path(__file__).resolve().parent.parent
    base_file = root / "meu-agente-harness" / "knowledge" / "contabil_tributario_anbima_base.md"
    erico_dir = root / "meu-agente-harness" / "agents" / "erico"

    assert base_file.exists(), "Base geral cont?bil/tribut?ria/ANBIMA n?o encontrada"
    base_text = base_file.read_text(encoding="utf-8")
    for token in [
        "CFC", "CPC", "IBRACON", "IFRS", "US GAAP", "PCAOB",
        "CPA-10", "CPA-20", "CEA", "C-Pro R", "C-Pro I", "CFG", "CGA", "CGE",
        "CBS", "IBS", "Imposto Seletivo",
    ]:
        assert token in base_text, f"Termo ausente na base geral: {token}"

    for fname in ["PROMPT.md", "RULES.md", "schema.json", "examples.json"]:
        fpath = erico_dir / fname
        assert fpath.exists(), f"Ficheiro ausente para o Erico: {fname}"
        assert fpath.read_text(encoding="utf-8").strip(), f"Ficheiro vazio para o Erico: {fname}"

    schema = json.loads((erico_dir / "schema.json").read_text(encoding="utf-8"))
    assert "handoff_envelope" in schema.get("properties", {})

    examples = json.loads((erico_dir / "examples.json").read_text(encoding="utf-8"))
    assert isinstance(examples, list) and len(examples) >= 1
