import unittest
from build import parse_yaml,merge,normalize,render_mihomo,render_qx,parse_qx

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

    def test_cross_client_parity(self):
        rules = ['+.ads.example.org', 'exact.example.net']
        self.assertEqual(parse_yaml(render_mihomo(rules)), set(rules))
        self.assertEqual(parse_qx(render_qx(rules)), set(rules))
        self.assertIn('HOST-SUFFIX,ads.example.org,REJECT', render_qx(rules))
        self.assertIn('HOST,exact.example.net,REJECT', render_qx(rules))

    def test_qx_rejects_unsafe_format(self):
        for raw in ['HOST-KEYWORD,ads,REJECT', 'HOST,+.ads.com,REJECT',
                    'HOST,ads.com,DIRECT', 'HOST,ads.com,REJECT\nHOST,ads.com,REJECT']:
            with self.assertRaises(ValueError):
                parse_qx(raw)

    def test_allow_applied_to_both(self):
        rules = merge({'+.example.com', 'ads.other.com'}, {'safe.example.com'}, {'safe.example.com'})
        self.assertEqual(parse_yaml(render_mihomo(rules)), {'ads.other.com'})
        self.assertEqual(parse_qx(render_qx(rules)), {'ads.other.com'})

    def test_historical_qx_exceptions(self):
        from build import ROOT, read_custom
        exceptions = {'ad.12306.cn', 'sdkapp.uve.weibo.com'}
        allow = read_custom(ROOT/'custom/allow.txt')
        self.assertTrue(exceptions <= allow)
        self.assertEqual(merge(exceptions, set(), allow), [])

if __name__=='__main__': unittest.main()
