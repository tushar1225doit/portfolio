"""Optional pre-publish validation; uses only Python's standard library."""
from pathlib import Path
import csv, json, re
ROOT=Path(__file__).resolve().parent
def read(name):return json.loads((ROOT/'data'/f'{name}.json').read_text(encoding='utf-8'))
def require(condition,msg):
    if not condition: raise ValueError(msg)
def local(path):
    resolved=(ROOT/path).resolve()
    require(resolved.is_relative_to(ROOT.resolve()),f'Unsafe path: {path}')
    require(resolved.is_file(),f'Missing file: {path}')
    return resolved
site,profile,projects,publications=[read(n) for n in ('site','profile','projects','publications')]
for n in ('education','experience','skills','interests'):read(n)
local(profile['portrait'])
if profile['cv']['enabled']:local(profile['cv']['path'])
ids=[p['id'] for p in projects]
require(len(ids)==len(set(ids)),'Duplicate project ID')
sections={s['id'] for s in site['sections']}
for p in projects:
    require(bool(re.fullmatch(r'[a-z0-9][a-z0-9-]*',p['id'])),f"Invalid ID: {p['id']}")
    require(p['section'] in sections,f"Unknown section: {p['id']}")
    require(all(p.get(k) for k in ('title','summary','type','question','method','outcome')),f"Incomplete project: {p['id']}")
    if p.get('visual',{}).get('kind')=='image':local(p['visual']['src'])
    if p.get('workflow'):local(p['workflow']['image'])
    for d in p.get('downloads',[]):local(d['path'])
    for l in p.get('links',[]):require(l['url'].startswith(('https://','http://')),f"Unsafe URL: {l['url']}")
for p in publications:require(p['projectId'] in ids,f"Publication references missing project: {p['projectId']}")
with local('assets/model_comparison_2018_2026.csv').open() as f: comparison=list(csv.DictReader(f))
with local('assets/post_election_evaluation_2026.csv').open() as f: municipalities=list(csv.DictReader(f))
require(len(comparison)==12,'Expected 12 election-model results')
require(len(municipalities)==290 and len({r['municipality_code'] for r in municipalities})==290,'Expected 290 unique municipalities')
for path in ('index.html','project.html','assets/app.js','assets/dashboard.js','assets/style.css','assets/project-covers.webp'):local(path)
print(f'PASS: {len(projects)} unique projects, {len(sections)} sections, linked local files, and {len(municipalities)} municipalities.')
