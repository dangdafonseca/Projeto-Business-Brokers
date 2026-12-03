import subprocess


def truncate_output(text: str, head_chars: int = 1500, tail_chars: int = 1500) -> str:
    """Mantém o início (Head) e o fim (Tail) de saídas longas para economizar contexto."""
    if not text:
        return ""
    if len(text) <= (head_chars + tail_chars):
        return text
    omitted = len(text) - (head_chars + tail_chars)
    return (
        f"{text[:head_chars]}\n\n"
        f"... [TRUNCADO PELO HARNESS: {omitted} caracteres omitidos] ...\n\n"
        f"{text[-tail_chars:]}"
    )


def run_safe_command(command: str) -> dict:
    """Executa um comando no terminal e devolve a saída já tratada."""
    result = subprocess.run(
        command,
        shell=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace"
    )
    raw_output = result.stdout if result.returncode == 0 else (result.stderr or result.stdout)
    return {
        "returncode": result.returncode,
        "output": truncate_output(raw_output)
    }


if __name__ == "__main__":
    teste = run_safe_command("git status")
    print("Status:", teste["returncode"])
    print(teste["output"])