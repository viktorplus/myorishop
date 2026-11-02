window.STATE =
{
  "version": 2,
  "slug": "principles-audit",
  "dir": "2026-11-02-principles-audit--wip",
  "title": "Аудит кода на соответствие принципам",
  "mode": "semi",
  "depth": "normal",
  "tier": "T1",
  "briefFile": "2026-11-02-brief.md",
  "memoryFile": "CLAUDE.md",
  "memoryOwner": "user",
  "skillDir": "C:/Users/Admin/.claude/skills/autopilot",
  "baseCommit": null,
  "startedAt": "2026-11-02T02:08:04+01:00",
  "updatedAt": "2026-11-02T02:10:44+01:00",
  "finishedAt": null,
  "stages": [
    {
      "id": "preflight",
      "status": "done",
      "startedAt": "2026-11-02T02:08:04+01:00",
      "finishedAt": "2026-11-02T02:08:22+01:00"
    },
    {
      "id": "manifest",
      "status": "done",
      "startedAt": "2026-11-02T02:08:22+01:00",
      "finishedAt": "2026-11-02T02:08:41+01:00"
    },
    {
      "id": "briefing",
      "status": "skipped",
      "startedAt": "2026-11-02T02:08:41+01:00",
      "finishedAt": "2026-11-02T02:08:54+01:00",
      "note": "вопросов не потребовалось: развилки решены и записаны в манифест"
    },
    {
      "id": "spec",
      "status": "done",
      "startedAt": "2026-11-02T02:09:06+01:00",
      "finishedAt": "2026-11-02T02:10:25+01:00"
    },
    {
      "id": "plan",
      "status": "active",
      "startedAt": "2026-11-02T02:10:25+01:00"
    },
    {
      "id": "build",
      "status": "pending"
    },
    {
      "id": "review",
      "status": "pending"
    },
    {
      "id": "final",
      "status": "pending"
    }
  ],
  "requirements": {
    "total": 8,
    "done": 0,
    "inTicket": 8,
    "inSpec": 0,
    "placeholder": 0,
    "deferred": 0,
    "dropped": 0
  },
  "tickets": [
    {
      "id": "01",
      "title": "Аудит проектирования БД",
      "requirements": [
        "R02",
        "R01",
        "R08i"
      ],
      "blockedBy": [],
      "wave": 1,
      "zone": [
        "(только чтение) находки-01"
      ],
      "review": "нет",
      "model": "обычная",
      "status": "pending",
      "retries": 0,
      "repairs": 0
    },
    {
      "id": "02",
      "title": "Аудит SOLID",
      "requirements": [
        "R03",
        "R01",
        "R08i"
      ],
      "blockedBy": [],
      "wave": 1,
      "zone": [
        "(только чтение) находки-02"
      ],
      "review": "нет",
      "model": "обычная",
      "status": "pending",
      "retries": 0,
      "repairs": 0
    },
    {
      "id": "03",
      "title": "Аудит REST",
      "requirements": [
        "R04",
        "R01",
        "R08i"
      ],
      "blockedBy": [],
      "wave": 1,
      "zone": [
        "(только чтение) находки-03"
      ],
      "review": "нет",
      "model": "обычная",
      "status": "pending",
      "retries": 0,
      "repairs": 0
    },
    {
      "id": "04",
      "title": "Аудит функционального стиля",
      "requirements": [
        "R05",
        "R01",
        "R08i"
      ],
      "blockedBy": [],
      "wave": 1,
      "zone": [
        "(только чтение) находки-04"
      ],
      "review": "нет",
      "model": "обычная",
      "status": "pending",
      "retries": 0,
      "repairs": 0
    },
    {
      "id": "05",
      "title": "Сводный отчёт",
      "requirements": [
        "R07i",
        "R01",
        "R02",
        "R03",
        "R04",
        "R05",
        "R06"
      ],
      "blockedBy": [
        "01",
        "02",
        "03",
        "04"
      ],
      "wave": 2,
      "zone": [
        "reports/2026-11-02-principles-audit.md"
      ],
      "review": "нет",
      "model": "обычная",
      "status": "pending",
      "retries": 0,
      "repairs": 0
    }
  ],
  "tests": null,
  "debt": {
    "placeholders": [],
    "assumptions": [],
    "emptyEnv": []
  },
  "additions": [],
  "coverage": {
    "found": 1,
    "fixed": 1,
    "deferred": 0,
    "items": []
  },
  "concerns": [],
  "blind": null,
  "beats": [
    "2026-11-02T02:08:04+01:00",
    "2026-11-02T02:08:22+01:00",
    "2026-11-02T02:08:39+01:00",
    "2026-11-02T02:08:41+01:00",
    "2026-11-02T02:08:54+01:00",
    "2026-11-02T02:09:06+01:00",
    "2026-11-02T02:10:25+01:00",
    "2026-11-02T02:10:27+01:00",
    "2026-11-02T02:10:29+01:00",
    "2026-11-02T02:10:31+01:00",
    "2026-11-02T02:10:44+01:00"
  ],
  "rev": 12,
  "waiting": null,
  "waits": [],
  "log": [
    {
      "t": "2026-11-02T02:08:04+01:00",
      "k": "init"
    },
    {
      "t": "2026-11-02T02:08:22+01:00",
      "k": "stage",
      "id": "manifest",
      "act": "start"
    },
    {
      "t": "2026-11-02T02:08:41+01:00",
      "k": "stage",
      "id": "briefing",
      "act": "start"
    },
    {
      "t": "2026-11-02T02:08:54+01:00",
      "k": "stage",
      "id": "briefing",
      "act": "skip",
      "note": "вопросов не потребовалось: развилки решены и записаны в манифест"
    },
    {
      "t": "2026-11-02T02:09:06+01:00",
      "k": "gate",
      "g": "G1",
      "ok": false,
      "open": 8,
      "total": 8
    },
    {
      "t": "2026-11-02T02:09:06+01:00",
      "k": "stage",
      "id": "spec",
      "act": "start"
    },
    {
      "t": "2026-11-02T02:10:25+01:00",
      "k": "stage",
      "id": "plan",
      "act": "start"
    },
    {
      "t": "2026-11-02T02:10:27+01:00",
      "k": "tier",
      "v": "T1"
    },
    {
      "t": "2026-11-02T02:10:29+01:00",
      "k": "tickets",
      "n": 5
    },
    {
      "t": "2026-11-02T02:10:31+01:00",
      "k": "gate",
      "g": "G3",
      "ok": true,
      "problems": 0
    },
    {
      "t": "2026-11-02T02:10:44+01:00",
      "k": "gate",
      "g": "G2",
      "ok": true,
      "found": 1,
      "fixed": 1,
      "deferred": 0
    }
  ],
  "reqList": [
    {
      "id": "R01",
      "text": "«соотвествует ли код всего проекта»",
      "status": "in-ticket"
    },
    {
      "id": "R02",
      "text": "«1 проектирование нереалиционных баз данных»",
      "status": "in-ticket"
    },
    {
      "id": "R03",
      "text": "«2 принцип SOLID»",
      "status": "in-ticket"
    },
    {
      "id": "R04",
      "text": "«3 лучшие практики REST»",
      "status": "in-ticket"
    },
    {
      "id": "R05",
      "text": "«4 лучшие практики Функциона́льного программи́рования»",
      "status": "in-ticket"
    },
    {
      "id": "R06",
      "text": "«используй автопилот»",
      "status": "in-ticket"
    },
    {
      "id": "R07i",
      "text": "(подразумевается) ответ — отчёт с вердиктом по каждому принципу и доказательствами (файл:строка)",
      "status": "in-ticket"
    },
    {
      "id": "R08i",
      "text": "(подразумевается) вопрос, а не просьба исправить — код проекта не меняется",
      "status": "in-ticket"
    }
  ],
  "gates": {
    "G1": {
      "ok": false,
      "at": "2026-11-02T02:09:06+01:00",
      "open": 8,
      "total": 8
    },
    "G3": {
      "ok": true,
      "at": "2026-11-02T02:10:31+01:00",
      "problems": 0
    },
    "G2": {
      "ok": true,
      "at": "2026-11-02T02:10:44+01:00",
      "found": 1,
      "fixed": 1,
      "deferred": 0
    }
  },
  "result": null
}
