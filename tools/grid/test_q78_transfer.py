import unittest
from q78_transfer import collect,empty,features,evaluate
class Tests(unittest.TestCase):
 def test_causal_and_dedup(self):
    relay={"schema":"KKP-GRID-RELAY-1.0","generated_utc":"2026-12-13T00:01:00Z","isos":{k:{"load_mw":100,"time":"2026-12-13T00:00:00Z"} for k in ["CAISO","ERCOT","MISO","SPP"]}}
    row={"tick":"a"*64,"status":"scored","issued":"2026-12-13T01:30:00Z","target":"2026-12-13T02:00:00Z","candidate":100,"temporal_linear":100,"e47_memory":100,"persistence":100,"actual":101}
    card={"schema":"GRID-E5-scorecard-v1","recent":[row]}
    a=collect(empty(),relay,None,"2026-12-13T00:10:00Z")
    self.assertIsNone(features(dict(row,issued="2026-12-13T00:30:00Z"),a,"candidate"))
    self.assertIsNotNone(features(row,a,"candidate"))
    self.assertNotIn("CAISO",a["relay"][0]["peers"])
    a=collect(a,relay,card,"2026-12-13T02:10:00Z")
    b=collect(a,relay,card,"2026-12-13T02:20:00Z")
    self.assertEqual(a,b)
    self.assertEqual(len(a["grid"]),1)
    r=evaluate(a)
    if "candidate" in r["models"]:self.assertEqual(r["models"]["candidate"]["evaluated"],0)
if __name__=="__main__":unittest.main()
