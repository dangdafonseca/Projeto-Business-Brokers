from harness_runner import truncate_output
from tools.db_tool import query_table_safe


def test_truncate_preserves_head_and_tail():
    texto_longo = "INICIO_" + ("x" * 4000) + "_FIM"
    resultado = truncate_output(texto_longo, head_chars=100, tail_chars=100)
    assert resultado.startswith("INICIO_")
    assert resultado.endswith("_FIM")
    assert "TRUNCADO PELO HARNESS" in resultado


def test_db_tool_self_healing_error():
    res = query_table_safe("tabela_inexistente_teste")
    assert res["status"] == "error"
    assert "actionable_instruction" in res
    assert len(res["actionable_instruction"]) > 10
