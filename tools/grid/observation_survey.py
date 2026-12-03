#!/usr/bin/env python3
"""Bounded public environmental feed survey and snapshot collection."""
import concurrent.futures as cf, datetime as dt, json, pathlib, urllib.request, xml.etree.ElementTree as ET
OUT=pathlib.Path("grid/data/observations");OUT.mkdir(parents=True,exist_ok=True)
NOW=dt.datetime.now(dt.timezone.utc).isoformat()
GIBS="https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities"
FEEDS={
 "eonet":"https://eonet.gsfc.nasa.gov/api/v3/events/geojson?status=open&limit=100",
 "gdacs":"https://www.gdacs.org/contentdata/xml/gdacsAPP_Home.geojson",
 "nz-quakes":"https://api.geonet.org.nz/quake?MMI=3",
 "nz-volcano":"https://api.geonet.org.nz/volcano/val",
 "us-volcano":"https://volcanoes.usgs.gov/vsc/api/volcanoApi/geojson",
 "nhc":"https://www.nhc.noaa.gov/CurrentStorms.json",
 "us-water":"https://api.waterdata.usgs.gov/ogcapi/v0/collections/latest-continuous/items?f=json&limit=100&parameter_code=00060",
 "coast-stations":"https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=waterlevels",
 "swpc-alerts":"https://services.swpc.noaa.gov/products/alerts.json"
}
def get(url):
 with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"GridRadar Environmental Observatory","Accept":"application/json,application/geo+json,application/xml,text/xml,*/*"}),timeout=35) as r:
  b=r.read(24_000_001)
 if len(b)>24_000_000:raise ValueError("response exceeds bound")
 return b
def count(d):
 if isinstance(d,list):return len(d)
 if isinstance(d,dict):
  for k in ("features","activeStorms","stations","data","events"):
   if isinstance(d.get(k),list):return len(d[k])
 raise ValueError("unknown publisher schema")
def write(name,d):
 (OUT/(name+".json")).write_text(json.dumps(d,separators=(",",":"),allow_nan=False))
def acquire(item):
 name,url=item
 try:
  d=json.loads(get(url));n=count(d);p={"status":"ok","source":url,"retrieved_at":NOW,"records":n,"data":d}
 except Exception as e:p={"status":"unavailable","source":url,"retrieved_at":NOW,"reason":type(e).__name__}
 write(name,p);print(name,p["status"],p.get("records"),flush=True)
def gibs():
 try:
  root=ET.fromstring(get(GIBS));layers=[]
  for l in root.iter():
   if l.tag.split("}")[-1]!="Layer":continue
   c={x.tag.split("}")[-1]:x for x in l};n=c.get("Name")
   if n is None or not n.text:continue
   t=next((x for x in l if x.tag.split("}")[-1] in ("Extent","Dimension") and x.get("name")=="time"),None)
   layers.append({"id":n.text,"title":c["Title"].text if "Title" in c else n.text,"abstract":(c["Abstract"].text or "")[:350] if "Abstract" in c else None,"default_time":t.get("default") if t is not None else None})
  if not layers:raise ValueError("no layers")
  write("gibs",{"status":"ok","source":GIBS,"retrieved_at":NOW,"records":len(layers),"data":layers});print("gibs",len(layers),flush=True)
 except Exception as e:write("gibs",{"status":"unavailable","source":GIBS,"retrieved_at":NOW,"reason":type(e).__name__});print("gibs unavailable",type(e).__name__,flush=True)
if __name__=="__main__":
 with cf.ThreadPoolExecutor(max_workers=5) as p:list(p.map(acquire,FEEDS.items()))
 gibs()
