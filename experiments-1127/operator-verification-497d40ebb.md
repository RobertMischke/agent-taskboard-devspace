# Verifikationsnachweis für develop 497d40ebb (27.11.2026)

Das Studio verweigert die Abnahme von AGT-3820 mit `integration-dead-end`: Für die spätere Veröffentlichung
`497d40ebb787227c16ef78b84b674486c00e32a7` (Integration von AGT-4244) liegt kein Gate-Nachweis vor.
Den Nachweis darf nur ein angemeldeter Mensch mit Owner- oder Operator-Rolle eintragen; Dienstkonten sind ausgeschlossen
(`OperatorCandidateVerificationPolicy.HasOperatorAuthority`). Der Operator-Agent hat ihn deshalb nicht eingetragen.

## Was geprüft wurde

Volle Verifikation genau dieses Commits auf der Gate-Maschine (kori-gate, 24 Kerne), 27.11.2026, 17:31:55 bis 17:43:53 UTC,
Skript `/home/agent/fastpath-verify-full.sh`, Protokoll `/home/agent/fastpath/verify-full-497d40ebb787227c16ef78b84b674486c00e32a7.log`.

| Suite | Bestanden | Fehlgeschlagen | Übersprungen |
|---|---:|---:|---:|
| `dotnet test backend.Tests/OrchestratorApi.Tests.csproj --no-build --filter Category!=MachineBound` | 18532 | 0 | 15 |
| `dotnet test orchestrator-engine.Tests/OrchestratorEngine.Tests.csproj --no-build --filter Category!=MachineBound` | 75 | 0 | 0 |
| `bash scripts/npm-frontend.sh run test:ci` (dreimal: feste Reihenfolge, Seeds 3641 und 1110) | 5704 | 0 | 1 |
| Wächter-Tests Backend, Runner, Task-Server | 253 + 3 + 3 | 0 | 0 |

Frontend-Build, Release-Build und Lint waren grün. SHA-256 des Protokolls:
`c28b91adb4c5f681bd5a8898d1c8446bf694a21f249a0651bc1cac546835d863`

## Eintragen (als Robert angemeldet)

`POST /api/projects/Agent%20Studio/operator-candidate-verifications`

```json
{
  "candidateSha": "497d40ebb787227c16ef78b84b674486c00e32a7",
  "cards": ["AGT-3820"],
  "verificationHost": "kori-gate",
  "suites": [
    { "command": "dotnet test backend.Tests/OrchestratorApi.Tests.csproj --no-build --filter Category!=MachineBound", "passed": 18532, "failed": 0, "skipped": 15 },
    { "command": "dotnet test orchestrator-engine.Tests/OrchestratorEngine.Tests.csproj --no-build --filter Category!=MachineBound", "passed": 75, "failed": 0, "skipped": 0 },
    { "command": "bash scripts/npm-frontend.sh run test:ci", "passed": 5704, "failed": 0, "skipped": 1 }
  ],
  "startedAtUtc": "2026-11-27T17:31:55Z",
  "endedAtUtc": "2026-11-27T17:43:53Z",
  "logHash": "c28b91adb4c5f681bd5a8898d1c8446bf694a21f249a0651bc1cac546835d863"
}
```

Weitere Karten, deren Lieferung in diesem Stand enthalten ist, lassen sich in `cards` ergänzen (bis 100 je Aufruf).
Danach geht die normale Abnahme von AGT-3820 durch.
