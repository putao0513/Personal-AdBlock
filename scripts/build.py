"""Build a conservative Mihomo domain rule-provider from AWAvenue ads + privacy (No.Unwelcome)."""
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

def main():
    with urllib.request.urlopen(urllib.request.Request(SOURCE,headers={'User-Agent':'Personal-AdBlock-Builder/1.0'}),timeout=30) as response:
        data = response.read(2_000_001)
    if len(data)>2_000_000:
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
    output.parent.mkdir(exist_ok=True)
    (ROOT/'upstream').mkdir(exist_ok=True)
    (ROOT/'upstream/awavenue.yaml').write_text(source,encoding='utf-8')
    output.write_text('# Derived from AWAvenue Ads Rule (GPL-3.0). See LICENSE and README.md.\n# Modified: merge local rules, deduplicate, remove conflicts with local allowlist.\npayload:\n'+''.join(f"  - '{r}'\n" for r in rules),encoding='utf-8')
    print(f'Upstream: {len(upstream)}; published: {len(rules)}')

if __name__ == '__main__':
    main()
