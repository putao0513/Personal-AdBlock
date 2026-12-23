"""Render opt-in test modules and a selected bundle; never touch stable or legacy files."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / 'modules/testing/v2.1'
ID = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*\Z')
HOST = re.compile(r'(?:[a-z0-9-]+\.)+[a-z0-9-]+\Z')
PATH = re.compile(r'/(?:[a-zA-Z0-9._/-]|\{version\}|\{mtop_service\})+\Z')

def pattern(row):
    if not ID.fullmatch(row['id']) or not HOST.fullmatch(row['host']) or not PATH.fullmatch(row['path']):
        raise ValueError('Invalid module id, host or path')
    if row['path'].count('{version}') > 1:
        raise ValueError('Only one version placeholder allowed')
    if '{mtop_service}' in row['path'] and row['path'] != '/gw/mtop.{mtop_service}.splash.ads':
        raise ValueError('Service placeholder restricted to Goofish splash path')
    if '{mtop_service}' in row['path'] and row['host'] not in ('acs.m.goofish.com', 'g-acs.m.goofish.com'):
        raise ValueError('Service placeholder restricted to Goofish hosts')
    # Keep path-only matching; never reject a request merely because its query mentions an ad.
    path = re.escape(row['path']).replace(r'\{version\}', r'v[0-9]+').replace(r'\{mtop_service\}', r'[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+)*')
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

def load_bundle(rows):
    catalog = json.loads((FOLDER / 'catalog.json').read_text(encoding='utf-8'))
    ids = catalog['bundle']['ids']
    lookup = {row['id']: row for row in rows}
    if not ids or len(ids) != len(set(ids)) or not set(ids) <= set(lookup):
        raise ValueError('Invalid bundle membership')
    selected = [lookup[id] for id in ids]
    if any(row['id'].startswith('goofish-expose') for row in selected):
        raise ValueError('Exposure-only experiments must stay out of the bundle')
    return selected

def render_bundle(rows):
    hosts = list(dict.fromkeys(row['host'] for row in rows))
    if len({pattern(row) for row in rows}) != len(rows):
        raise ValueError('Duplicate URL rules in bundle')
    return (
        '# Personal-AdBlock V2.2 startup bundle - experimental; not verified on device\n'
        '# Amap and exposure-only tests excluded; no remote scripts or network settings\n'
        + 'hostname = ' + ', '.join(hosts) + '\n\n'
        + ''.join(f"# {row['id']} | {row['source']}\n{pattern(row)} url reject-200\n" for row in rows)
    )

def expected_files(rows):
    files = {row['id'] + '.conf': render(row) for row in rows}
    files['startup-all.conf'] = render_bundle(load_bundle(rows))
    return files

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    rows = load_catalog()
    expected = expected_files(rows)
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
    print(f'{len(expected)} test artifacts (including bundle): {"verified" if args.check else "generated"}')

if __name__ == '__main__':
    main()
