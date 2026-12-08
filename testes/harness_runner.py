import subprocess
from datetime import datetime


MAX_STEPS = 5
MAX_CONSECUTIVE_ERRORS = 2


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


class AgentHarnessRunner:
    def __init__(self, session_id: str):
        self.session_id = session_id
        self.step_count = 0
        self.consecutive_errors = 0
        self.halted = False

    def run_command(self, command: str) -> dict:
        if self.halted:
            return {
                "status": "halted",
                "reason": "Circuit Breaker acionado. Intervenção humana necessária."
            }

        if self.step_count >= MAX_STEPS:
            self.halted = True
            return {
                "status": "halted",
                "reason": f"Limite máximo de {MAX_STEPS} passos atingido na sessão."
            }

        self.step_count += 1
        result = subprocess.run(
            command,
            shell=True,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace"
        )

        raw_output = result.stdout if result.returncode == 0 else (result.stderr or result.stdout)
        clean_output = truncate_output(raw_output)

        if result.returncode == 0:
            self.consecutive_errors = 0
            status = "success"
        else:
            self.consecutive_errors += 1
            status = "error"

        if self.consecutive_errors >= MAX_CONSECUTIVE_ERRORS:
            self.halted = True
            return {
                "status": "halted",
                "step": self.step_count,
                "reason": f"Circuit Breaker acionado após {MAX_CONSECUTIVE_ERRORS} erros seguidos.",
                "last_output": clean_output
            }

        return {
            "status": status,
            "step": self.step_count,
            "returncode": result.returncode,
            "timestamp": datetime.now().isoformat(),
            "output": clean_output
        }


if __name__ == "__main__":
    runner = AgentHarnessRunner(session_id="teste-local-01")
    print("Passo 1 (válido):", runner.run_command("git status")["status"])
    print("Passo 2 (erro 1):", runner.run_command("comando_invalido_1")["status"])
    print("Passo 3 (erro 2 - deve acionar disjuntor):", runner.run_command("comando_invalido_2"))
