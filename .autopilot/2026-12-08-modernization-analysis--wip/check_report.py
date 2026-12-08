"""Check command for ticket 01: the report has every required section and nothing outside reports/ changed.

Usage: python .autopilot/2026-12-08-modernization-analysis--wip/check_report.py
Exit 0 = green. Prints each failed check.
"""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REPORT = ROOT / "reports" / "2026-12-08-modernization-plan.md"
SECTIONS = ["0", "1", "2", "3", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "4", "5", "6", "6.1",
            "7", "7.0", "7.1", "7.2", "7.3", "7.4", "7.5", "7.6", "7.7", "7.8", "7.9", "8", "9", "10", "11", "12"]
MUST_MENTION = {
    "находка A": r"офлайн",
    "ввод кода": r"300\s*мс",
    "rental": r"rental",
    "оплата поставщику": r"поставщик",
    "инвентаризация": r"[Ии]нвентаризац",
    "приход как на листе": r"лист",
    "карта": r"2026-12-08-project-map\.html",
    "этапы": r"\bP7\b",
    "needs verification": r"needs verification",
    "опись функций старой версии (G44)": r"[Оо]пись функций",
    "дата операции задним числом": r"задним числом",
}
failures = []

if not REPORT.exists():
    failures.append(f"нет файла {REPORT}")
else:
    text = REPORT.read_text(encoding="utf-8")
    headings = re.findall(r"^#{2,4}\s+§?(\d+(?:\.\d+)?)[\s.]", text, flags=re.M)
    for s in SECTIONS:
        if s not in headings:
            failures.append(f"нет раздела §{s} (заголовок вида '## {s}. …' или '## §{s} …')")
    for name, pat in MUST_MENTION.items():
        if not re.search(pat, text):
            failures.append(f"не упомянуто: {name}")
    short = text.split("\n## ", 2)
    lines0 = [l for l in (short[1] if len(short) > 1 else "").splitlines()[1:] if l.strip()]
    if len(lines0) > 15:
        failures.append(f"§0 длиннее 15 непустых строк ({len(lines0)})")
    if re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}", text):
        failures.append("в отчёте есть адрес почты — убрать")

changed = subprocess.run(["git", "-C", str(ROOT), "status", "--porcelain", "--", "app", "tests", "alembic",
                          "scripts", "deploy", "launcher"], capture_output=True, text=True).stdout.strip()
if changed:
    failures.append("изменены файлы кода проекта:\n" + changed)

for f in failures:
    print("FAIL:", f)
print("OK" if not failures else f"{len(failures)} проблем(ы)")
sys.exit(1 if failures else 0)
