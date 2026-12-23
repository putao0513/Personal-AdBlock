"""Render opt-in, single-host test modules only; never touch stable or legacy files."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / 'modules/testing/v2.1'
ID = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*\Z')
HOST = re.compile(r'(?:[a-z0-9-]+\.)+[a-z0-9-]+\Z')
PATH = re.compile(r'/(?:[a-zA-Z0-9._/-]|\{version\})+\Z')

def pattern(row):
    if not ID.fullmatch(row['id']) or not HOST.fullmatch(row['host']) or not PATH.fullmatch(row['path']):
        raise ValueError('Invalid module id, host or path')
    if row['path'].count('{version}') > 1:
        raise ValueError('Only one version placeholder allowed')
    # Keep path-only matching; never reject a request merely because its query mentions an ad.
    path = re.escape(row['path']).replace(r'\{version\}', r'v[0-9]+')
    if row.get('mtop_version', False):
        if not row['path'].startswith('/gw/mtop.'):
            raise ValueError('Version suffix only allowed for mtop')
        path += r'(?:/[0-9]+(?:\.[0-9]+)*)?'
    return r'^https://' + re.escape(row['host']) + path + r'/?(?:\?[^\s#]*)?(?:#[^\s]*)?$'

def render(row):
    return (f"# Personal-AdBlock {row['id']} - experimental; not verified on device\n"
            f"# Endpoint reference: {row['source']}\n"
            f"hostname = {row['host']}\n\n{pattern(row)} url reject-200\n")

def load_catalog():
    catalog = json.loads((FOLDER / 'catalog.json').read_text(encoding='utf-8'))
    rows = catalog['modules']
    if len({r['id'] for r in rows}) != len(rows):
        raise ValueError('Duplicate IDs')
    return rows

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    rows = load_catalog()
    expected = {row['id'] + '.conf': render(row) for row in rows}
    if args.check:
        actual = {p.name for p in FOLDER.glob('*.conf')}
        if actual != set(expected):
            raise SystemExit('Missing or unexpected test modules')
        for name, content in expected.items():
            if (FOLDER / name).read_text(encoding='utf-8') != content:
                raise SystemExit(f'Generated module drift: {name}')
    else:
        for name, content in expected.items():
            (FOLDER / name).write_text(content, encoding='utf-8')
    print(f'{len(expected)} isolated test modules: {"verified" if args.check else "generated"}')

if __name__ == '__main__':
    main()
