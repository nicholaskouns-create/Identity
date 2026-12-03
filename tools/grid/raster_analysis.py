#!/usr/bin/env python3
"""Measured Sentinel-2 L2A paired window at the map center supplied in the Grid receipt."""
import datetime as dt,json,pathlib,urllib.request,urllib.parse,hashlib
import numpy as np
import rasterio
from rasterio.transform import from_origin
from rasterio.warp import transform,reproject,Resampling
OUT=pathlib.Path("grid/data/raster-analysis");OUT.mkdir(parents=True,exist_ok=True)
LON,LAT=-102.06176785454835,33.496526082273405
N=100;STEP=20;BANDS=["red","green","nir","swir16","swir22"]
EPSG=32613
x,y=map(lambda a:a[0],transform("EPSG:4326",f"EPSG:{EPSG}",[LON],[LAT]))
left=np.floor(x/STEP)*STEP-N*STEP/2;top=np.ceil(y/STEP)*STEP+N*STEP/2
TR=from_origin(left,top,STEP,STEP)
corners=[(left,top),(left+N*STEP,top),(left+N*STEP,top-N*STEP),(left,top-N*STEP)]
xx,yy=transform(f"EPSG:{EPSG}","EPSG:4326",*[list(v) for v in zip(*corners)])
def request():
 now=dt.datetime.now(dt.timezone.utc)
 q={"collections":"sentinel-2-c1-l2a","bbox":f"{LON-.02},{LAT-.02},{LON+.02},{LAT+.02}","datetime":(now-dt.timedelta(days=100)).isoformat().replace("+00:00","Z")+"/"+now.isoformat().replace("+00:00","Z"),"limit":100}
 with urllib.request.urlopen("https://earth-search.aws.element84.com/v1/search?"+urllib.parse.urlencode(q),timeout=40) as r:return json.load(r)["features"]
def read(scene):
 assets=scene["assets"];data={};cal={};urls={}
 for k in ["scl",*BANDS]:
  a=assets[k];href=a["href"]
  if href.startswith("s3://"):
   bucket,path=href[5:].split("/",1);href="https://"+bucket+".s3.amazonaws.com/"+path
  dest=np.full((N,N),-9999,dtype="float32")
  with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",GDAL_HTTP_TIMEOUT="30",AWS_NO_SIGN_REQUEST="YES"):
   with rasterio.open(href) as src:
    reproject(rasterio.band(src,1),dest,src_transform=src.transform,src_crs=src.crs,src_nodata=src.nodata if src.nodata is not None else 0,dst_transform=TR,dst_crs=f"EPSG:{EPSG}",dst_nodata=-9999,resampling=Resampling.nearest)
  urls[k]=href
  if k=="scl":mask=np.isin(dest,[4,5,6]);continue
  meta=a.get("raster:bands",[{}])[0]
  if "scale" not in meta or "offset" not in meta:raise ValueError("missing published scale/offset "+k)
  scale,offset=float(meta["scale"]),float(meta["offset"]);cal[k]={"scale":scale,"offset":offset}
  mask &= (dest!=-9999)&(dest!=0)
  data[k]=np.round(dest.astype("float64")*scale+offset,6)
 return {"id":scene["id"],"time":scene["properties"]["datetime"],"calibration":cal,"assets":urls,"valid":mask.ravel().astype(int).tolist(),"bands":{k:np.where(mask,v,0).ravel().tolist() for k,v in data.items()}},float(mask.mean())
def ratio(a,b):
 d=a+b
 return np.divide(a-b,d,out=np.full_like(d,np.nan),where=np.abs(d)>1e-8)
def field(s,a,b):
 r=ratio(np.array(s["bands"][a]),np.array(s["bands"][b]));r[~np.array(s["valid"],bool)]=np.nan;return r
def stats(x):
 v=x[np.isfinite(x)];return {"count":len(v),"mean":float(v.mean()),"min":float(v.min()),"max":float(v.max())} if len(v) else {"count":0}
def spectral(s):
 valid=np.array(s["valid"],bool).reshape(N,N);pos=next(( (i,j) for i in range(0,N-4,5) for j in range(0,N-4,5) if valid[i:i+5,j:j+5].all()),None)
 if pos is None:raise ValueError("no fully valid spectral window")
 i,j=pos;v=np.stack([np.array(s["bands"][k]).reshape(N,N)[i:i+5,j:j+5] for k in BANDS],axis=-1).ravel()
 rms=np.sqrt(np.mean(v*v));v=v/rms
 m=np.arange(-2,3);Jz=np.diag(m);Jp=np.diag(np.sqrt(6-m[:-1]*(m[:-1]+1)),-1);I=np.eye(5)
 def lift(A,k):
  a=[I,I,I];a[k]=A;return np.kron(np.kron(a[0],a[1]),a[2])
 Z=sum(lift(Jz,k) for k in range(3));R=sum(lift(Jp,k) for k in range(3))
 C=Z@Z+(R@R.T+R.T@R)/2
 eig,U=np.linalg.eigh(C);P=U[:,np.isclose(eig,6)|np.isclose(eig,30)];P=P@P.T
 K=(C-6*np.eye(125))@(C-30*np.eye(125));G=np.eye(125)-K@K/99144
 z=v.copy()
 for _ in range(220):z=G@z
 return {"window":[i,j],"rank":int(round(np.trace(P))),"rms":float(rms),"retained_energy_fraction":float(np.linalg.norm(P@v)**2/np.linalg.norm(v)**2),"residual":float(np.linalg.norm(z-P@v)/np.linalg.norm(v)),"kernel_relative_residual":float(np.linalg.norm(K@z)/(432*np.linalg.norm(v))),"steps":220}
def main():
 scenes=request();scenes=[s for s in scenes if all(k in s.get("assets",{}) for k in ["scl",*BANDS])]
 scenes.sort(key=lambda s:s["properties"]["datetime"],reverse=True)
 selected=[]
 for s in scenes[:30]:
  if selected and (dt.datetime.fromisoformat(selected[0]["time"].replace("Z","+00:00"))-dt.datetime.fromisoformat(s["properties"]["datetime"].replace("Z","+00:00"))).days<7:continue
  try:
   item,f=read(s);print(s["id"],f,flush=True)
   if f>=.75:selected.append(item)
   if len(selected)==2:break
  except Exception as e:print("scene error",s["id"],str(e)[:160],flush=True)
 if len(selected)<2:raise ValueError("no usable distinct scene pair")
 after,before=selected
 d={"schema":"grid-raster-pair-v1","provider":"Copernicus Sentinel-2 C1 L2A / Element 84 Earth Search","license":"Contains modified Copernicus Sentinel data","center":[LON,LAT],"width":N,"height":N,"resolution_m":STEP,"epsg":EPSG,"coordinates":[list(a) for a in zip(xx,yy)],"band_order":BANDS,"quality":"SCL 4,5,6 only; no-data excluded; nearest-neighbor sampling","before":before,"after":after}
 path=OUT/"texas-pair.json";path.write_text(json.dumps(d,separators=(",",":"),allow_nan=False))
 fields={"ndvi":field(after,"nir","red"),"nbr":field(after,"nir","swir22"),"ndmi":field(after,"nir","swir16"),"mndwi":field(after,"green","swir16"),"dnbr":field(before,"nir","swir22")-field(after,"nir","swir22"),"dndvi":field(after,"nir","red")-field(before,"nir","red"),"dnir":np.where(np.array(after["valid"],bool)&np.array(before["valid"],bool),np.array(after["bands"]["nir"])-np.array(before["bands"]["nir"]),np.nan)}
 receipt={"schema":"grid-raster-python-v1","pair_sha256":hashlib.sha256(path.read_bytes()).hexdigest(),"before":before["id"],"after":after["id"],"before_time":before["time"],"after_time":after["time"],"fields":{k:stats(v) for k,v in fields.items()},"spectral":spectral(after)}
 (OUT/"texas-validation.json").write_text(json.dumps(receipt,indent=2,allow_nan=False))
 print(json.dumps(receipt),flush=True)
if __name__=="__main__":main()
