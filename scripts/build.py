"""Build native Mihomo and Quantumult X rule sets from one conservative domain source."""
import argparse
import hashlib
import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule/main/Filters/AWAvenue-Ads-Rule-Clash-No.Unwelcome.yaml'
DOMAIN = re.compile(r'(?:\+\.)?(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\Z')

def normalize(s):
    s = s.strip().lower()
    if not DOMAIN.fullmatch(s):
        raise ValueError(f'Unsupported domain pattern: {s!r}')
    return s

def parse_yaml(s):
    rows = []
    payload = False
    for line in s.splitlines():
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        if line == 'payload:' and not payload:
            payload = True
            continue
        match = re.fullmatch(r"-\s+(['\"])([^'\"]+)\1", line)
        if not payload or not match:
            raise ValueError(f'Unexpected source line: {line!r}')
        rows.append(normalize(match[2]))
    if not payload:
        raise ValueError('No payload')
    return set(rows)

def read_custom(path):
    return {normalize(s) for line in path.read_text().splitlines() if (s := line.split('#',1)[0].strip())}

def contains(pattern, name):
    if pattern.startswith('+.'):
        root = pattern[2:]
        return name == root or name.endswith('.' + root)
    return pattern == name

def overlaps(a,b):
    return contains(a,b.removeprefix('+.')) or contains(b,a.removeprefix('+.'))

def merge(upstream, extra, allow):
    return sorted(r for r in upstream | extra if not any(overlaps(r,a) for a in allow))

ATTRIBUTION = '# Derived from AWAvenue Ads Rule (GPL-3.0). See LICENSE and README.md.\n# Modified: merge local rules, deduplicate, remove conflicts with local allowlist.'

def render_mihomo(rules):
    return ATTRIBUTION + "\npayload:\n" + ''.join(f"  - '{r}'\n" for r in rules)

def render_qx(rules):
    return ATTRIBUTION + '\n' + ''.join(
        f"HOST-SUFFIX,{r[2:]},REJECT\n" if r.startswith('+.') else f"HOST,{r},REJECT\n"
        for r in rules
    )

def parse_qx(text):
    rules = set()
    for line in text.splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        kind, domain, policy = line.split(',')
        if kind not in ('HOST', 'HOST-SUFFIX') or policy != 'REJECT' or domain.startswith('+.'):
            raise ValueError(f'Unsupported QX rule: {line!r}')
        rule = normalize(('+.' if kind == 'HOST-SUFFIX' else '') + domain)
        if rule in rules:
            raise ValueError(f'Duplicate QX rule: {line!r}')
        rules.add(rule)
    return rules

def digest(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--offline', action='store_true', help='Build from committed upstream snapshot; no network')
    args = parser.parse_args()
    snapshot = ROOT/'upstream/awavenue.yaml'
    if args.offline:
        data = snapshot.read_bytes()
    else:
        with urllib.request.urlopen(urllib.request.Request(SOURCE, headers={'User-Agent':'Personal-AdBlock-Builder/2.0'}), timeout=30) as response:
            data = response.read(2_000_001)
    if len(data) > 2_000_000:
        raise ValueError('Upstream too large')
    source = data.decode('utf-8-sig')
    upstream = parse_yaml(source)
    if not 100 <= len(upstream) <= 10000:
        raise ValueError('Unexpected upstream count')
    rules = merge(upstream,read_custom(ROOT/'custom/block.txt'),read_custom(ROOT/'custom/allow.txt'))
    if len(rules) < len(upstream)*0.8:
        raise ValueError('Unexpected number of filtered entries')
    output = ROOT/'dist/adblock.yaml'
    if output.exists():
        old = parse_yaml(output.read_text())
        if not 0.8*len(old) <= len(rules) <= 1.2*len(old):
            raise ValueError('Rule count changed by more than 20%; review required')
    mihomo, qx = render_mihomo(rules), render_qx(rules)
    if parse_yaml(mihomo) != set(rules) or parse_qx(qx) != set(rules):
        raise ValueError('Cross-client rule parity failed')
    manifest = {
        'schema_version': 1,
        'builder_version': '2.0.0',
        'source': SOURCE,
        'source_sha256': digest(source),
        'upstream_count': len(upstream),
        'rule_count': len(rules),
        'files': {
            'adblock.yaml': {'sha256': digest(mihomo), 'format': 'mihomo-domain-yaml'},
            'adblock-qx.list': {'sha256': digest(qx), 'format': 'quantumult-x-filter'}
        },
        'rewrite_rules': 'excluded; manual testing only',
    }
    output.parent.mkdir(exist_ok=True)
    snapshot.parent.mkdir(exist_ok=True)
    # All validation occurs before writing; CI only commits after success.
    snapshot.write_text(source, encoding='utf-8')
    output.write_text(mihomo, encoding='utf-8')
    (output.parent/'adblock-qx.list').write_text(qx, encoding='utf-8')
    (output.parent/'manifest.json').write_text(json.dumps(manifest, indent=2)+'\n', encoding='utf-8')
    print(f'Upstream: {len(upstream)}; published: {len(rules)} per client; parity verified')

if __name__ == '__main__':
    main()
