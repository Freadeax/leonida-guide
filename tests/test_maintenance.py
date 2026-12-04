import sys, unittest, copy
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import maintenance as m
class Test(unittest.TestCase):
 def setUp(self):
  self.n={k:[] for k in m.FIELDS}; self.n.update(quellen={},importiert=[],version='test'); self.b={'batch_id':'test.json','date':'2026-12-04','sources':{'s':{'name':'Fixture','url':'https://example.org','grade':'A','accessed':'2026-12-04','evidence':'Synthetic test only'}},'entries':{'tipps':[{'thema':'Test','t':'Deutsch','en':{'thema':'Test','t':'English'},'src':['s']}]}}
 def test_roundtrip(self):
  s='prefix /*DATEN*/{"a":1}/*ENDE*/ suffix'; self.assertEqual(m.encode(s,{'a':2}),'prefix /*DATEN*/{"a":2}/*ENDE*/ suffix')
 def test_plan(self): self.assertEqual(m.plan(self.n,{},self.b),{'tipps':1})
 def test_replay(self):
  m.plan(self.n,{},self.b)
  with self.assertRaises(ValueError): m.plan(self.n,{},self.b)
 def test_missing_translation(self):
  del self.b['entries']['tipps'][0]['en']
  with self.assertRaises(ValueError): m.plan(self.n,{},self.b)
 def test_unverified_source(self):
  self.b['sources']['s']['grade']='C'
  with self.assertRaises(ValueError): m.plan(self.n,{},self.b)
 def test_no_coordinates(self):
  self.b['entries']['tipps'][0]['p']=[1,2]
  with self.assertRaises(ValueError): m.plan(self.n,{},self.b)
 def test_duplicate(self):
  self.b['entries']['tipps']*=2
  with self.assertRaises(ValueError): m.plan(self.n,{},self.b)
if __name__=='__main__': unittest.main()
