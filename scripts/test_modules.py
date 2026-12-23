import re
import unittest
from build_modules import FOLDER, load_catalog, pattern, render, load_bundle, render_bundle, expected_files

class TestModules(unittest.TestCase):
    def setUp(self):
        self.rows = load_catalog()

    def test_positive(self):
        for row in self.rows:
            path = row['path'].replace('{version}', 'v12').replace('{mtop_service}','idle.home')
            base = 'https://' + row['host'] + path
            for url in (base, base + '/', base + '?foo=bar'):
                self.assertIsNotNone(re.fullmatch(pattern(row), url), (row['id'],url))
            if row.get('mtop_version'):
                self.assertIsNotNone(re.fullmatch(pattern(row),base+'/1.0/?foo=bar'))

    def test_negative(self):
        for row in self.rows:
            path = row['path'].replace('{version}','v12').replace('{mtop_service}','idle.home')
            base = 'https://' + row['host'] + path
            for url in (base+'Extra',base+'/business',base+'.v2',
                        base.replace('https://','http://'),
                        'https://'+row['host']+'.example.net'+path,
                        'https://'+row['host']+'/business?next='+path,
                        'https://'+row['host']+'/login', 'https://'+row['host']+'/order'):
                self.assertIsNone(re.search(pattern(row),url),(row['id'],url))

    def test_single_host_no_script_or_network_change(self):
        for row in self.rows:
            lines = [line for line in render(row).splitlines() if line and not line.startswith('#')]
            self.assertEqual(lines, ['hostname = '+row['host'],pattern(row)+' url reject-200'])
            self.assertNotIn('*',row['host'])
            self.assertNotIn('amap',row['host'])
            self.assertNotRegex(row['host'],r'weixin|wechat|alipay|tenpay')

    def test_generated_equals_catalog(self):
        expected = expected_files(self.rows)
        self.assertEqual({p.name for p in FOLDER.glob('*.conf')},set(expected))
        for name, content in expected.items():
            self.assertEqual((FOLDER/name).read_text(),content)

    def test_bundle_scope(self):
        rows = load_bundle(self.rows)
        lines = [line for line in render_bundle(rows).splitlines() if line and not line.startswith('#')]
        self.assertEqual(len(rows), 8)
        self.assertEqual(len(set(r['host'] for r in rows)), 8)
        self.assertEqual(lines[0], 'hostname = ' + ', '.join(r['host'] for r in rows))
        self.assertEqual(lines[1:], [pattern(r)+' url reject-200' for r in rows])
        self.assertTrue(all('amap' not in r['host'] and 'expose' not in r['id'] for r in rows))
        for row in rows:
            base = 'https://' + row['host'] + row['path'].replace('{version}','v12').replace('{mtop_service}','idle.home')
            self.assertEqual(sum(bool(re.fullmatch(pattern(r),base)) for r in rows),1)
            self.assertFalse(any(re.search(pattern(r),'https://'+row['host']+'/login?url='+base) for r in rows))
        self.assertFalse(any(re.search(pattern(r),'https://acs.m.goofish.com/gw/mtop.idle.ad.expose') for r in rows))

    def test_reject_bad_input(self):
        for change in ({'host':'*.example.com'}, {'host':'host.com, other.com'},
                       {'path':'/login|.*'}, {'path':'/abc?url=ad'}, {'id':'../amap'}):
            with self.assertRaises(ValueError):
                pattern(dict(self.rows[0],**change))

if __name__ == '__main__':
    unittest.main()
