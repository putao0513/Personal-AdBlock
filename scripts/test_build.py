import unittest
from build import parse_yaml,merge,normalize

class TestBuild(unittest.TestCase):
    def test_parse(self):
        self.assertEqual(parse_yaml("# comment\npayload:\n - 'ad.example.com'\n - '+.tracker.example.org'\n - 'ad.example.com'"),{'ad.example.com','+.tracker.example.org'})
    def test_allow(self):
        self.assertEqual(merge({'+.example.com','ad.example.org','safe.example.net'},{'x.example.com'},{'safe.example.com','+.example.net'}),['ad.example.org','x.example.com'])
    def test_reject_unsupported(self):
        for value in ['*','http://ads.com','DOMAIN,ads.com','*.ads.com']:
            with self.assertRaises(ValueError): normalize(value)
    def test_reject_html(self):
        with self.assertRaises(ValueError): parse_yaml('<html>error</html>')
    def test_case(self):
        self.assertEqual(normalize('Ads.Example.COM'),'ads.example.com')

if __name__=='__main__': unittest.main()
