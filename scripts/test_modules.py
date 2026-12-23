import re
import unittest
from build_modules import FOLDER, load_catalog, pattern, render

class TestModules(unittest.TestCase):
    def setUp(self):
        self.rows = load_catalog()

    def test_positive(self):
        for row in self.rows:
            path = row['path'].replace('{version}', 'v12')
            base = 'https://' + row['host'] + path
            for url in (base, base + '/', base + '?foo=bar'):
                self.assertIsNotNone(re.fullmatch(pattern(row), url), (row['id'],url))
            if row.get('mtop_version'):
                self.assertIsNotNone(re.fullmatch(pattern(row),base+'/1.0/?foo=bar'))

    def test_negative(self):
        for row in self.rows:
            path = row['path'].replace('{version}','v12')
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
        self.assertEqual({p.stem for p in FOLDER.glob('*.conf')},{r['id'] for r in self.rows})
        for row in self.rows:
            self.assertEqual((FOLDER/(row['id']+'.conf')).read_text(),render(row))

    def test_reject_bad_input(self):
        for change in ({'host':'*.example.com'}, {'host':'host.com, other.com'},
                       {'path':'/login|.*'}, {'path':'/abc?url=ad'}, {'id':'../amap'}):
            with self.assertRaises(ValueError):
                pattern(dict(self.rows[0],**change))

if __name__ == '__main__':
    unittest.main()
