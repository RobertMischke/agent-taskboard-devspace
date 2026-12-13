"""Validate documents only. Does not build or test the product or alter its checkout."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import csv
import hashlib
import json
import runpy
import subprocess

RESULTS = Path('/home/agent/runner-work/tasks/AGT-4153/results')
CHECKOUT = Path('/home/agent/runner-work/PROJ-002/worktrees/AGT-4153')

class Scan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.links, self.dependencies, self.h1 = [], [], [], ''
        self.in_h1 = False
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        if tag == 'a' and 'href' in attrs:
            self.links.append(attrs['href'])
        if tag in ('script', 'link', 'img', 'iframe') and (attrs.get('src') or attrs.get('href')):
            self.dependencies.append(attrs.get('src') or attrs.get('href'))
        if tag == 'h1':
            self.in_h1 = True
    def handle_endtag(self, tag):
        if tag == 'h1':
            self.in_h1 = False
    def handle_data(self, data):
        if self.in_h1:
            self.h1 += data

errors = []
scans = {}
for path in RESULTS.rglob('*.html'):
    scan = Scan()
    scan.feed(path.read_text())
    scans[path.resolve()] = scan
links_checked = 0
for path, scan in scans.items():
    if len(scan.ids) != len(set(scan.ids)):
        errors.append(f'Duplicate ids: {path}')
    if scan.dependencies:
        errors.append(f'External or embedded runtime dependency: {path}')
    for href in scan.links:
        url = urlsplit(href)
        if url.scheme or url.netloc:
            continue
        target = (path.parent / unquote(url.path)).resolve() if url.path else path
        if not target.is_relative_to(RESULTS):
            errors.append(f'Link outside results: {href}')
        if not target.exists() and target != RESULTS/'verification.json':
            errors.append(f'Missing link: {target}')
        if url.fragment and (target not in scans or unquote(url.fragment) not in scans[target].ids):
            errors.append(f'Missing anchor: {target}#{url.fragment}')
        links_checked += 1

manifest = json.loads((RESULTS/'dossier/workbench.json').read_text())
decisions = json.loads((RESULTS/'dossier/decisions.json').read_text())
tasks = {task['id']: task for task in manifest['implementationTasks']}
if manifest['entrypoint'] != 'index.html' or manifest['status'] != 'decision-pending':
    errors.append('Incorrect draft manifest entrypoint/status')
if decisions != manifest['openDecisions']:
    errors.append('Decision manifest divergence')
for decision in decisions:
    if decision['recommended'] not in decision['options'] or decision['status'] != 'open':
        errors.append(f'Invalid draft decision {decision["id"]}')
visiting, done = set(), set()
def walk(ident):
    if ident in visiting:
        errors.append('Dependency cycle: '+ident)
        return
    if ident in done:
        return
    visiting.add(ident)
    for dependency in tasks[ident]['dependsOn']:
        if dependency not in tasks:
            errors.append('Unknown dependency: '+dependency)
        else:
            walk(dependency)
    visiting.remove(ident)
    done.add(ident)
for ident in tasks:
    walk(ident)

with (RESULTS/'dossier/stop-census.csv').open() as stream:
    census = list(csv.DictReader(stream))
for row in census:
    for source in row['sources'].split(','):
        if source not in scans[(RESULTS/'dossier/sources.html').resolve()].ids:
            errors.append('Missing census source: '+source)
    for task in row['slice'].split(','):
        if task not in tasks:
            errors.append('Missing census slice: '+task)

source_data = runpy.run_path(str(RESULTS/'build-research.py'))
source_checks = []
for ident, title, relative, ranges in source_data['SOURCES']:
    path = CHECKOUT/relative
    if not path.is_file():
        errors.append('Missing source: '+relative)
        continue
    source_checks.append({'id':ident,'path':relative,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
    if source_checks[-1]['sha256'] not in (RESULTS/'dossier/sources.html').read_text():
        errors.append('Source hash absent from evidence: '+ident)

head = subprocess.run(['git','rev-parse','HEAD'], cwd=CHECKOUT, capture_output=True,text=True,check=True).stdout.strip()
status = subprocess.run(['git','status','--porcelain=v1'], cwd=CHECKOUT,capture_output=True,text=True,check=True).stdout
discovery = subprocess.run(['git','grep','-n','AGT-4077','HEAD','--','docs','backend','runner','task-server','orchestration-decisions','contracts','.agents'],cwd=CHECKOUT,capture_output=True,text=True)
if head != source_data['SHA']:
    errors.append('Snapshot changed during research')
if status:
    errors.append('Source checkout changed: '+status)
if not scans[(RESULTS/'report.html').resolve()].h1.startswith('Research:'):
    errors.append('Primary heading lacks Research:')
if not (RESULTS/'prompt.md').read_text().startswith('# Research:'):
    errors.append('Prompt lacks Research:')
if '{{' in (RESULTS/'report.html').read_text() or '[[' in (RESULTS/'report.html').read_text():
    errors.append('Unexpanded report placeholders')

files = [path for path in RESULTS.rglob('*') if path.is_file() and path.name != 'verification.json']
linked = {(RESULTS/urlsplit(href).path).resolve() for href in scans[(RESULTS/'report.html').resolve()].links if urlsplit(href).path}
for path in files:
    if path.name != 'report.html' and path.resolve() not in linked:
        errors.append('Unlinked companion: '+str(path.relative_to(RESULTS)))
if any(path.stat().st_size > 8_000_000 for path in files):
    errors.append('A file exceeds 8 MB')
if sum(path.stat().st_size for path in files) > 100_000_000:
    errors.append('Result exceeds 100 MB')

# The publication copy differs only by relative companion-link rebasing.
report = (RESULTS/'report.html').read_text()
expected = report.replace('href="dossier/', 'href="')
for companion in ['status.md','prompt.md','build-research.py','validate-results.py','style.txt','body.txt','verification.json','preparation-manifest.json']:
    expected = expected.replace(f'href="{companion}"',f'href="../{companion}"')
expected = expected.replace('href="index.html"','href="../report.html"')
if (RESULTS/'dossier/index.html').read_text() != expected:
    errors.append('Publication form differs from primary content')

result = {
    'status':'passed' if not errors else 'failed',
    'repositorySha':head,
    'command':'python3 /home/agent/runner-work/tasks/AGT-4153/results/validate-results.py',
    'scope':'Document and artifact validation only; not product testing or visual browser validation.',
    'checks':{
        'htmlDocuments':len(scans),'localLinksChecked':links_checked,
        'sourceExcerpts':len(source_checks),'stopPathFamilies':len(census),
        'implementationCards':len(tasks),'ownerDecisions':len(decisions),
        'manifestShape':'checked against observed Dossier conventions, not a formal JSON Schema validator',
        'dependencyGraph':'acyclic' if len(done)==len(tasks) else 'invalid',
        'publicationContentEquivalent':(RESULTS/'dossier/index.html').read_text()==expected,
        'sourceWorktreeStatus':status or 'clean',
        'noExternalRuntimeDependencies':all(not scan.dependencies for scan in scans.values()),
        'buildsRun':False,'productTestsRun':False,'browserOrScreenshotRun':False,
    },
    'agt4077Discovery':{'command':'git grep -n AGT-4077 HEAD -- docs backend runner task-server orchestration-decisions contracts .agents','exitCode':discovery.returncode,'matches':discovery.stdout,'interpretation':'No tracked matching result in searched repository areas; external task results were not queried.'},
    'errors':errors,
    'artifactBytesExcludingVerification':sum(path.stat().st_size for path in files),
    'artifactHashesExcludeThisSelfReferentialFile':True,
    'artifacts':[{'path':str(path.relative_to(RESULTS)),'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()} for path in sorted(files)],
    'sources':source_checks,
}
(RESULTS/'verification.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({key:value for key,value in result.items() if key not in ('sources','artifacts')},indent=2))
raise SystemExit(1 if errors else 0)
