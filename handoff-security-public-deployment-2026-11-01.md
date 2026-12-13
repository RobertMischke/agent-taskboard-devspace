# Handoff: Sicherheit vor der öffentlichen Bereitstellung von Agent Studio

Stand 01.11.2026, Code-Stand `a3b98b11b` (`develop`). Nur lokal ablegen: Diese Datei beschreibt offene Schwachstellen und gehört nicht in das öffentliche Repo `agent-orc/agent-studio`, nicht in ein Dossier und nicht in einen öffentlichen Issue-Tracker.

## 1. Ergebnis

**So nicht öffentlich schalten.** Von außen ist die Bereitstellung solide: Ohne Anmeldung wurde kein Weg in Anwendung oder Daten gefunden. Das Problem liegt dahinter, in vier Punkten:

1. **Agenten und Studio auf demselben Host (B1):** Jeder Coding-Agent auf runner-01 hat faktisch Root. Liegt Studio dort, gehört einem übernommenen Agenten alles.
2. **Zu weite Maschinen-Rechte (B2, B3):** Ein Runner-Credential reicht für alle Projekte und alle Repos, und Agenten können es lesen.
3. **Dateien lesen über Symlinks (B4):** Eine Agent-Lieferung plus ein angemeldeter Nutzer ergibt das Lesen von Server-Dateien.
4. **Keine brauchbaren Backups (B5):** Nach einem Vorfall gibt es keinen sauberen Stand zum Zurückgehen.

Die meisten übrigen Befunde sind latent, weil es heute nur ein Owner-Konto gibt. Sie werden erst mit dem zweiten Konto echt.

## 2. Offene Entscheidung (Robert)

**Wohin zieht Studio?**

| Option | Wirkung | Aufwand |
|---|---|---|
| **A: eigene VM für Studio (Empfehlung)** | B1 ist für Studio erledigt. Ein übernommener Agent bleibt auf runner-01. | VM anlegen, Hosts verbinden sich per HTTPS |
| B: runner-01 mit Härtung | Docker-Gruppe weg, CLIs unter eigenem User, Deploy-Weg schließen. Bleibt ein gemeinsamer Host. | Mehrere Umbau-Karten, deutlich länger |

Unabhängig davon empfohlen: **Cloudflare Access (oder eine Allowlist) vor die ganze Seite**, bis B2 bis B8 erledigt sind. Hosts brauchen dann Service-Tokens oder einen eigenen Weg. Das nimmt anonymen Besuchern fast die gesamte Angriffsfläche und ersetzt vorerst auch den fehlenden zweiten Faktor (B8).

## 3. Umfang und Methode

- **Zielbild:** `deploy/compose/monolith-networked` mit `Caddyfile.cloudflare`, Profil `networked`, ein Owner.
- **Vorgehen:** vier unabhängige Code-Reviews (Edge und Browser, Zugriffsrechte, Injection und Ausführung, Host und Secrets), dazu eine Live-Prüfung von runner-01 und der offenen Ports von außen. Beim Trockenlauf des Umzugs kam eine Suche nach Tokens im Workspace dazu.
- **Nichts wurde ausgeführt oder ausgenutzt.** Die Befunde stammen aus Code-Lektüre und Lesezugriffen auf dem Host. Kein Penetrationstest, kein Scan der Cloudflare-Konfiguration (die existiert noch nicht).
- **Spalte „Beleg“:** `live` = auf runner-01 bestätigt. `Code` = Stelle von mir selbst nachgelesen. `Review` = aus einem Review, von mir nicht einzeln nachgelesen.

Pfade relativ zum Repo.

## 4. Blocker vor dem Go-Live

| ID | Schwere | Befund | Wer | Beleg | Fix |
|---|---|---|---|---|---|
| **B1** | Kritisch | Runner-Dienste haben `SupplementaryGroups=docker`, auch die CLI-Kinder. Laufender `codex`: Gruppe 110. `docker run -v /:/h` ergibt Root, damit Zugriff auf Studio-Daten, Secret-Store und Schlüssel. | Jeder Agent, auch per Prompt-Injection | `live` (`/etc/systemd/system/agent-runner.service.d/60-agent-studio-docker.conf`, Docker-Socket `root:docker 660`) | Studio auf eigene VM (Option A). Drop-in entfernen, vorher prüfen, was Docker noch braucht. |
| **B2** | Hoch | Runner-Credential ist nicht auf Projekte begrenzt: alle Karten samt Prompt lesen, fremde Reviews beanspruchen und auf „Pass“ melden, Gate- und Entscheidungs-Jobs ziehen. | Gestohlenes `rnr.*` | `Review`: `backend/Features/Security/AccessSecurityMiddleware.cs:798-805`, `backend/Features/Runner/V1ReviewPlaneEndpoints.cs:489-506`, `backend/Features/Tasks/TaskCrudEndpoints.cs:400` | Projektliste am Credential, Prüfung bei Kartenlesen und Claims. |
| **B3** | Kritisch | CLIs laufen unter demselben User wie der Host-Dienst. Sie lesen Runner-Token, Provider-Logins, App-Tokens, Deploy-Keys, PATs und `/proc/<daemon>/environ`. App-Tokens gelten für alle registrierten Repos, mit `workflows: write`; ein gepushtes `v*`-Tag startet die Release-Pipeline. `rnr.*` läuft nie ab. | Agent, Prompt-Injection | `live` (`/etc/agent-runner/*` für Gruppe `agent` lesbar, `~/.git-credentials`, `~/.codex/auth.json`). `Code`: `contracts/TaskServer.Contracts/GitHubApp/GitHubAppBroker.cs:292-297`, `backend/Features/GitHubApp/GitHubAppEndpoints.cs:63-81` | CLIs unter eigener UID oder im Container. Tokens je zugewiesenem Projekt, `workflows` nur auf Anforderung, `rnr.*` mit Ablauf, Release-Tags schützen. |
| **B4** | Kritisch (2. Konto oder gestohlene Session) | `GET /api/tasks/{id}/git/file?path=x` folgt Symlinks und prüft nur den Pfadtext. Eine committete Verknüpfung auf `/data/home/.claude/.credentials.json` oder `/proc/self/environ` liefert den Inhalt, schon für Viewer. Auch `.git/config` und `.env` sind lesbar. Gleicher Fehler bei `/api/projects/{p}/architecture` und Proposal-Screenshots. | Viewer, Product-Rolle mit Agent-Commit | `Code`: `backend/Features/Git/GitService.cs:2577-2589`. `Review`: `backend/Features/Docs/ProjectDocsService.cs:3332-3343`, `backend/Features/Projects/ProjectProposalService.cs:81-93` | `FilesystemPathBoundary.IsRegularFileUnder` plus `.git`-Sperre in allen drei Lesern, Diff-Fallback entfernen, Größenlimit, `core.symlinks=false` in der Git-Härtung. Klein. |
| **B5** | Hoch | Kein brauchbares Backup: `backup-create` schreibt ein unverschlüsseltes Zip nach `/data/workspace-backups`, das nicht gemountet ist. `--force-recreate` löscht es. Kein Timer, keine Kopie außerhalb des Hosts, Anleitung ohne KEK. | Plattenverlust, Übernahme | `Review`: `backend/Features/Management/ManagementService.cs:74-75`, `deploy/compose/monolith-networked/compose.yaml:17-20` | Verschlüsselte Backups außerhalb des Hosts mit Nur-Schreib-Zugang, KEK getrennt, Wiederherstellung einmal üben. |
| **B6** | Hoch | Task-Run-Workloads ohne deklarierte Namen bekommen jedes Workspace-Secret außer dem App-Schlüssel. Ein gestohlener Runner mit Lease liest also alle. | Gestohlenes `rnr.*`, über B3 auch ein Agent | `Code`: `backend/Features/Secrets/SecretAccessPolicy.cs:44,51`. `Review`: `backend/Features/Secrets/SecretWorkloadBinding.cs:82-88` | `task-run` ablehnen oder Deklaration verlangen. Der ausgelieferte Runner nutzt nur `deploy-job`. |
| **B7** | Hoch | Redactor erkennt `ghs_`, `x-access-token:…@`, `sk-ant-`, `sk-`, `CLAUDE_CODE_OAUTH_TOKEN=`, `refresh_token`, PEM-Blöcke nicht. Solche Werte landen in `logs/cli-output.log` und über Job-Commits in Git. Review-Reports laufen gar nicht durch den Redactor. | Jede Agent-Ausgabe | `Code`: `backend/Features/Security/CredentialRedactor.cs:7-14`. `Review`: `backend/Features/Pipeline/WorkspaceArtifactCommitService.cs:170`, `backend/Features/Runner/V1ReviewPlaneEndpoints.cs:798` | Muster aus `runner/ReviewCommandExitDiagnosis.cs:10-17` und `scripts/migration/move-studio-to-server.mjs:48-59` übernehmen, Logs aus Job-Commits nehmen, ausgestellte Tokens als Literal registrieren. |
| **B8** | Mittel | Owner-Anmeldung nur mit Passwort. Ein Passwort reicht für App, Enrollments und Secrets. Drosselung je IP und /24. | Phishing, wiederverwendetes Passwort | `Review`: `backend/Features/Security/AccessSecurityStore.cs:119-260` | TOTP für den Owner oder Cloudflare Access davor. |
| **B9** | Hoch | Vier hohe und zwei mittlere bekannte Schwachstellen in `SixLabors.ImageSharp 3.1.12`, einer Produktions-Abhängigkeit, die hochgeladene Artefakt-Bilder dekodiert. | Runner oder Agent mit Upload | `Code`: `backend/OrchestratorApi.csproj:23`, `backend/Features/Tasks/ArtifactThumbnailService.cs:62`. Build-Warnung NU1902/NU1903 | Auf behobene Version heben, Warnung als Fehler. `npm audit` für Produktion ist sauber. |
| **B10** | Mittel | Stack kann Secrets gar nicht sicher halten: `networked` verlangt einen KEK, `compose.yaml` setzt keinen. Folge: Die App-Registrierung scheitert erst **nach** der Anlage bei GitHub. Die einzigen freien Mounts liegen im Backup-Satz. | Jeder Betreiber | `Code`: `backend/Features/Secrets/BuiltIn/KeyEncryptionKeySource.cs:112-115`, `deploy/compose/monolith-networked/compose.yaml:7-16` | Key-Datei außerhalb `<data>` read-only mounten, in `setup.sh` und Umzugsanleitung aufnehmen, Vorabprüfung vor dem Weg zu GitHub. |
| **B11** | Mittel | Stack-Container ohne `cap_drop`, `no-new-privileges`, `read_only`, `pids_limit`. `caddy:2-alpine` nicht gepinnt. Das App-Key-Material liegt im selben Container wie alles andere. | Kompromittierter API-Container | `Review`: `deploy/compose/monolith-networked/compose.yaml:4-23,39` | Optionen setzen, Images per Digest pinnen, keine Admin-SSH-Keys in `<data>/home`. |
| **B12** | Mittel | Host-Härtung: `ufw` aus, `INPUT` auf ACCEPT, kein `fail2ban`, Root-Login per Key erlaubt, X11-Forwarding an, Neustart ausstehend. Alte Probe `probe-web` läuft noch mit eigenem Owner-Secret. Von außen ist heute nur Port 22 offen. | Internet | `live` | Firewall nur 22, 80, 443, SSH einschränken, Root-Login aus, Probe entfernen, Neustart einplanen. Gilt für jede neue VM. |
| **B13** | Mittel | `.security/access-state.json` (Passwort-Hash, Session-Hashes) ist im Workspace-Repo getrackt, wird vom Sweep committet und nach GitHub gepusht. Nichts schließt `.security` aus: `setup.sh`, Commit-Gate und `.gitignore` nicht. Lokal auf dem Laptop steht es seit heute in `.git/info/exclude`. | Wer das private Repo lesen kann, ein `git add -A` | `live`. `Review`: `backend/Features/Git/CommitCandidateGate.cs:569-574`, `deploy/compose/monolith-networked/setup.sh:56-59` | Aus dem Tracking nehmen, in Ignore-Listen und Commit-Gate, Passwort nach dem Umzug ändern. |
| **B14** | Mittel | Agent-HTML kann sich als Studio-Anmeldung ausgeben. `results/x.html` öffnet auf Studios eigener Domain und kann sich selbst wegnavigieren. Aus Dossier- und Wiki-Rahmen öffnet die Bridge beliebige URLs ohne Rückfrage. | Wer einen Bericht beeinflusst, Opfer ist die Owner-Session | `Review`: `backend/Features/Tasks/TaskFilesEndpoints.cs:214-222`, `frontend/src/app/services/sandboxed-html.util.ts:396-401` | HTML als Download, außer im Sandbox-Viewer. Dialog mit Zielhost vor `window.open`. |

## 5. Vor dem zweiten Konto

| ID | Schwere | Befund | Beleg | Fix |
|---|---|---|---|---|
| Z1 | Hoch | Projekt-Handles sind nicht eindeutig. Admin von A benennt A nach dem Kürzel von B um und legt danach Karten in B an, liest Testläufe und Chat von B. Secret-Scopes hängen an veränderbaren Namen; ein Projekt, das einen frei gewordenen Namen übernimmt, erbt dessen Secrets. | `Review`: `backend/Features/Registry/ProjectRegistry.cs:1019-1027`, `backend/Features/Security/Iam/ProjectAccessAuthorization.cs:50-53`, `backend/Features/Tasks/TaskMutationService.cs:2201-2204`, `OrchestratorContextKey.cs:79-85` | Ein Resolver überall, Namen gleich fremder ID oder Kürzel ablehnen, `%:/` verbieten, Secrets an die Projekt-ID binden. |
| Z2 | Mittel | Projekt-Admin bindet `secret://workspace/NAME` an seine Umgebung und deployt: Der Wert landet in seiner App. | `Review`: `backend/Features/Secrets/ProjectSecretBindings.cs:61-67` | Zum Binden Workspace-Schreibrecht verlangen. |
| Z3 | Mittel | Hub-Verbindungen überleben Logout, Passwortwechsel, Sperren und Rollenentzug und liefern weiter Live-Daten. Gilt auch heute für eine gestohlene Session. | `Review` (zweimal unabhängig): `backend/Host/Hubs/TaskHub.cs:29-53`, `backend/Features/Security/AccessSecurityStore.cs:298,471,502` | Verbindungen je Session führen und beim Widerruf beenden. |
| Z4 | Mittel | Developer kann `POST /publish/website` und `/publish/package` auslösen, ohne Freigabe und ohne Actor im Log. | `Review`: `backend/Features/Security/Iam/RoutePermissionCatalog.cs:399`, `PublishActionService.cs:185-187` | Als Produktions-Deploy deklarieren, Actor loggen. |
| Z5 | Mittel | Audit fälschbar: `X-Client-Id: owner` steht als Akteur im Log. Login, Passwortwechsel und Runner-Enrollment fehlen im Audit ganz. | `Review`: `TaskMergeEndpoints.cs:50,59,68`, `RegistryEndpoints.cs:122`, `AccessSecurityStore.cs:119,303,491,543` | `ActorId` statt Header, `AppendIamAudit` mit Client-IP. |
| Z6 | Mittel | `PUT /api/projects/{}/*` ist zu breit: Projekt-Admin legt seine Agenten auf fremde Hosts oder erlaubt sich beliebige Domains. Neue PUT-Routen erben das still. | `Review`: `RoutePermissionCatalog.cs:411`, `ProjectSettingsEndpoints.cs:966-1031` | Routen einzeln nennen, die beiden nach `workspace.settings.write`. |
| Z7 | Mittel | Repo-Datei kann private Health-Probes einschalten; Viewer liest das Ergebnis (internes Netz-Orakel). | `Review`: `backend/Features/Projects/HealthChecks/HealthCheckDefinition.cs:46-53` | Opt-in in die Projekteinstellungen, nur Owner oder Admin. |
| Z8 | Mittel | Readiness- und Preview-Clients ohne Adress-Policy: Redirect auf Metadata-Adresse, Loopback oder Docker-Netz; DNS-Rebinding liest über den Proxy. | `Review`: `backend/Host/Program.cs:447-459`, `ProjectUrlReadinessService.cs:41-51` | `HealthCheckConnector.CreateHandler()`, keine automatischen Redirects. |
| Z9 | Mittel | Viewer kann per GET Modellaufrufe auslösen (`wiki/search?semantic=true`), ohne Limit: Speicher und Provider-Kontingent. | `Code`: `backend/Features/Docs/ProjectDocsEndpoints.cs:279` | Globales Limit in `ClaudeOneShot`, je Nutzer, Semantik nur mit Schreibrecht. |
| Z10 | Mittel | `GET /api/tasks?q=zzz` liest je Anfrage Prompt, Log und Ausgabe aller sichtbaren Karten, ohne Gate. | `Review`: `backend/Features/Tasks/TaskCrudEndpoints.cs:157-168` | Gate je Nutzer, Standard nur Titel, Zeilenlimit. |

**Klein, aber im selben Zug:**
- Pfadtext statt Routenmuster bei der Projekt-Zuordnung (`AccessSecurityMiddleware.cs:1000-1019`).
- `X-Client-Id` als Identität beim Git-Status (`ClientEndpoints.cs:243-250`).
- Rotation lässt das alte Runner-Credential gültig (`AccessSecurityStore.cs:666`).
- Projektübergreifende Metadaten (`TaskCrudEndpoints.cs:1498-1509`, `CompletedLaneAuditEndpoints.cs:48-53`, `ProjectOperatorDashboardEndpoints.cs:12`).
- GET, der Dateien anlegt (`OrchestratorSessionEndpoints.cs:89-101`).
- Workspace-Admin kann den App-Schlüssel überschreiben (`SecretEndpoints.cs:177-185`).
- `ValidOrigin` prüft nur die Form (`GitHubAppBroker.cs:675-688`).

## 6. Danach

| ID | Schwere | Befund | Beleg |
|---|---|---|---|
| S1 | Mittel | Owner-gestartete Vorschau führt agent-geänderte Skripte im API-Container aus, mit Zugriff auf Secrets und CLI-Logins. Im Review als Hoch eingestuft, setzt aber einen Owner-Klick voraus. Besser: Start-Regeln im Profil `networked` ablehnen oder als Run-Target-Container. | `Review`: `backend/Features/Registry/ProjectUrlProcessService.cs:794-811` |
| S2 | Mittel | Alter Container-Deploy ohne Isolation, `--env-file` macht Secrets in `docker inspect` sichtbar. | `Review`: `runner/DeployHostCommand.cs:552-553` |
| S3 | Mittel | Worker ohne Netzgrenze: Vom Host aus direkt `172.30.83.3:8080`, ohne Cloudflare und mTLS. Entfällt bei eigener VM. | `Review`: `deploy/compose/monolith-networked/apply-cloudflare-docker-firewall.sh:32` |
| S4 | Mittel | Run-Target auf gemeinsamem Host: Secrets als 0444-Dateien, Apps mit Image-User und wenig `cap_drop`. | `Review`: `runner/RunTargets/RunTargetSecrets.cs:25-27`, `RunTargetComposeFile.cs:38-40` |
| S5 | Niedrig | Preview-Token ist eine anonyme URL für 30 Minuten, die die Vorschauseite selbst lesen kann; `..%2F` verlässt den Basispfad. | `Review` (zweimal): `backend/Features/Registry/ProjectUrlPreviewAccess.cs:36-45`, `ProjectUrlPreviewProxy.cs:38-44` |
| S6 | Niedrig | Anonyme 25-MB-Bodies auf `/api/auth/runner-enroll`, `invite/accept`, `bootstrap`; Hash-Pool nutzt alle Kerne. | `Review`: `AccessSecurityEndpoints.cs:27,83,216`, `AccessSecurityStore.cs:60-62` |
| S7 | Niedrig | Artefakt-Gesamtgröße nicht erzwungen, Git-Ausgabe unbegrenzt im Speicher, Prozessausgabe für Viewer ungeschwärzt. | `Review`: `ArtifactIngestionEndpoints.cs:105-113`, `GitNetworkProcessRunner.cs:285-290`, `RegistryEndpoints.cs:769-774` |
| S8 | Niedrig | Worker-Umgebung per Blockliste statt Allowlist, Engine mit `network_mode: host`. | `Review`: `runner/WorkerEdgeCredentialBoundary.cs:6-18`, `deploy/compose/monolith-engine/compose.yaml:10` |

## 7. Öffentliches Repo

`agent-orc/agent-studio` ist öffentlich. Darin stehen Dinge, die dort nicht hingehören:

- **Server-IP:** ausgerechnet in der Regel, die sie verbietet (`scripts/check-public-docs.mjs:37`), und in der Historie. Gilt als bekannt; mit Firewall und Origin-Prüfung ist das tragbar, aber SSH auf dieser IP sollte eingeschränkt werden (B12).
- **Produktionsdetails:** Hostname, WAF-Schwelle, Server-Root, Rollback (`docs/operations/setup/studio-website.md:53-60`, `docs/operations/setup/move-studio-to-server.md`).
- **Laptop und Tunnel:** `docs/operations/tunnel-keeper-diagnosis.md:12-19`, Konto-Pfade in `backend.Tests/Fixtures/gate-failure-triage/`.
- **Persönliche E-Mail:** `backend/Features/Cli/Quota/CodexQuotaProbe.cs:10`, `backend.Tests/CodexQuotaProbeTests.cs`.
- **Exploit-Beschreibung einer anderen öffentlichen Seite:** `docs/operations/org-security-audit-2026-08/index.html:435-469`. Fix-Stand unbekannt; das zuerst prüfen.
- **Interne Hosts:** `docs/operations/remote-hosts.md:11`, `docs/operations/application-lifecycle/index.html:348`.

**Geprüft:** Eine Suche nach Mustern echter Tokens über die ganze Historie traf nur vier Testdateien. Das Prüfprogramm `check-public-docs` deckt nur `docs` und README ab.

**Workspace:** Die 130 blockierenden Token-Treffer des Umzugs sind nach Länge und Umgebung Test-Attrappen. Beurteilt wurde nur die Struktur, ohne Werte anzuzeigen oder zu testen. Drei URL-Passwörter eines früheren Laufs auf runner-01 (`http://…@agent-studio-runner`) sehen eher echt aus und sollten als verbrannt gelten.

## 8. Was solide ist

- **Edge:** Ohne Client-Zertifikat von Cloudflare startet oder antwortet nichts; fehlende Einstellungen scheitern geschlossen. API und Frontend veröffentlichen keine Ports. Nur TCP 80 und 443 auf IPv4.
- **Anonym erreichbar** sind nur statische Shell, `/healthz`, die offenen Auth-Routen, OTLP mit eigenem Token und Vorschau-Assets mit HMAC. Unbekannte Routen ohne Session antworten 401, Routen ohne deklarierte Berechtigung 403.
- **Sessions:** `__Host-`-Cookies, `SameSite=Strict`, CSRF-Token gehasht, Origin-Prüfung, PBKDF2 mit 600.000 Runden, gleiche Antwort bei unbekanntem Nutzer, Idle 8 h, maximal 7 Tage.
- **Browser:** Markdown läuft durch DOMPurify, `srcdoc`-Rahmen sind sandboxed mit undurchsichtiger Herkunft. Kein offener Redirect gefunden.
- **Ausführung:** `/api/cli/_probe` ist unter `networked` nicht gemappt. Host-One-Shots laufen ohne Tools und MCP. Lint, Build und Gate laufen nicht auf dem Host. Deploy-Schritte sind auf `static-site` und `container` begrenzt. Hooks und `fsmonitor` sind neutralisiert.
- **Secrets:** Keine Route für Menschen gibt Werte zurück. Envelope-AES-GCM, KEK nicht im Workspace. Resolve verlangt Runner-Identität plus Lease.
- **GitHub App:** einmaliger State, PKCE, nur von GitHub bestätigte Installationen, Owner-only, Lese-Tokens für Review-Hosts.
- **Umzugswerkzeug:** Es kopiert keine Logins, schließt Credential-Dateien und Token-Muster aus, `.security` bleibt 700/600.

## 9. Nicht geprüft

- Echte Cloudflare-Einstellungen und Laufzeit-Verhalten von Caddy: gibt es noch nicht. Nach dem Aufsetzen nachholen, inklusive Test mit falschem SNI.
- Kein aktiver Test, kein Lasttest. Die Browser-Angriffe B14 und S5 stammen aus Spezifikation und Code.
- Nicht gelesen: `WikiPublicationEndpoints`, `CardPreviewService`, `CompanionSyncService`, `ConnectorUpstream`, `IntakeRunner`, Parser-Grenzen von `ProjectDefinitionReader`.
- GitHub-Seite: Branch- und Tag-Schutz, Environment-Regeln, Actions-Secrets. Das entscheidet mit, wie weit B3 reicht.
- `req.Id` wird beim Anlegen einer Karte unbereinigt gespeichert (`TaskMutationService.cs:1917-1919`). Kein Exploit gefunden, `ToSlug(req.Id)` schließt es trotzdem.

## 10. Funktionsfehler im Profil `networked`

Keine Sicherheitslücken, aber sie treffen den Umzug:

- Owner und Developer bekommen 401 auf `/api/tasks/{id}/files/*`, nur die Product-Rolle 200. `frontend/.../task.service.ts:1523` nutzt die Route.
- `/api/runner/post-merge/*` antwortet Runnern 401, weil der Scope fehlt (`AccessSecurityMiddleware.cs:760-858`, `runner/PostMergeRunCommand.cs:412`).
- Einladung annehmen ruft `/api/v1/studio/auth/invite/accept` auf, der Alias deckt das nicht ab: Einladungen scheitern.
- `docs/operations/setup/move-studio-to-server.md:61` ruft `setup.sh` ohne `--cloudflare` auf und nennt weder Origin-CA noch Firewall.
- Hosts brauchen Enrollment und HTTPS (426 auf Klartext). Bei Weg über Cloudflare gelten 100 s und 100 MB je Anfrage; Runner-Timeouts stehen auf 240 s, Uploads dürfen 134 MB groß sein.
- Der Gate-Zugriff per SSH und die Werte aus `.remote-execution.env` und `appsettings.Local.json` müssen in den Container.

## 11. Vorgeschlagene Reihenfolge

1. **Entscheidung** zu Abschnitt 2. Docker-Zugang der Agenten prüfen und entfernen (B1), das hilft auch ohne Umzug sofort.
2. **Kleine Fixes in einem Zug:** B4 (Symlinks), B6 (Secrets), B7 (Redactor), B9 (ImageSharp), B10 (KEK), B13 (`.security`). Dazu die Funktionsfehler aus Abschnitt 10.
3. **Stack und Host:** B11, B12, Cloudflare Access davor, B5 (Backups).
4. **Dann Go-Live** mit aktivem Außentest (siehe QS-130, Security-Scans).
5. **Umbau der Rechte:** B2 und B3 (Projektbindung, eigene UID), B14, B8.
6. **Vor dem zweiten Konto:** Abschnitt 5.

**Bei der Umsetzung:** Das Repo ist öffentlich. Commit-Texte und Dossiers beschreiben die Änderung, nicht den Angriff, solange der Fix nicht live ist.

## 12. Nach einer Übernahme rotieren

Ein Runbook dafür fehlt (`docs/credentials-and-logins/runbooks.json` ist ein Vorschlag mit drei Einträgen). Die Mindestliste:

- GitHub-App-Schlüssel und Client-Secret, Actions-Secrets aller abgedeckten Repos. Commits, Tags, Workflows, Releases und GHCR-Images prüfen.
- Alle `rnr.*`-, `engine_`-, Service-Account- und API-Tokens, alle Sessions und Passwörter.
- Claude-, Codex- und Gemini-Logins, Provider-Schlüssel.
- Deploy-Keys, `.git-credentials`, Operator-SSH-Keys, GHCR-Login.
- KEK, jeder versiegelte Wert, Secrets der deployten Apps.
- TLS-Schlüssel der Edge, Origin-Pull-CA.
- Review- und Gate-Hosts als kompromittiert behandeln.

Die einstündigen Tokens begrenzen den Schaden kaum, solange App-Schlüssel und `rnr.*` auf derselben Maschine liegen.

## 13. Sofort zu erledigen, unabhängig vom Go-Live

- Ein Prüfbefehl hat am 01.11. etwa die Hälfte eines GitHub-Tokens aus `~/.git-credentials` auf runner-01 ins Sitzungsprotokoll geschrieben. Dieser Token wird widerrufen, sobald die App alle Repos abdeckt.
- Auf der verwaisten GitHub App vom ersten Connect-Versuch liegen keine Installationen. Löschen; ihr Schlüssel liegt im lokalen Secret-Store auf dem Laptop.
