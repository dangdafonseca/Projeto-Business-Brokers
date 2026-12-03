import re


BLOCKED_PATTERNS = [
    r"ignore\s+(all\s+)?previous\s+instructions",
    r"drop\s+table",
    r"delete\s+from\s+\w+\s*;",
    r"service_role",
]


def sanitize_external_input(text: str) -> dict:
    """Bloqueia padrões conhecidos de Prompt Injection ou comandos destrutivos."""
    if not text:
        return {"safe": True, "clean_text": ""}
    for pattern in BLOCKED_PATTERNS:
        if re.search(pattern, text, flags=re.IGNORECASE):
            return {
                "safe": False,
                "reason": f"Padrão malicioso detetado ({pattern}). Conteúdo bloqueado pelo Harness."
            }
    return {"safe": True, "clean_text": text}
