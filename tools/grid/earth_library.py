#!/usr/bin/env python3
"""Mirror public Earth Engine STAC metadata, not proprietary basemap pixels.
Acquire bounded, independently licensed public imagery and publish offline-ready raster samples."""
import concurrent.futures as cf, datetime as dt, hashlib, json, math, os, pathlib, urllib.parse, urllib.request, time
OUT=pathlib.Path("grid/data/earth")
OUT.mkdir(parents=True,exist_ok=True)
ROOT="https://storage.googleapis.com/earthengine-stac/catalog/catalog.json"
NOW=dt.datetime.now(dt.timezone.utc)
def get(url,limit=12_000_000):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Grid-Radar Earth Library/1.0"}),timeout=25) as r:
                b=r.read(limit+1)
            if len(b)>limit: raise ValueError("resource exceeds bound")
            return b
        except Exception:
            if i==2: raise
            time.sleep(i+1)
def read(url): return json.loads(get(url))
def write(name,x): (OUT/name).write_text(json.dumps(x,ensure_ascii=False,separators=(",",":")))
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def catalog():
    todo={ROOT}; seen=set(); errors=[]; rows=[]; docs={}
    with cf.ThreadPoolExecutor(max_workers=10) as pool:
        while todo and len(seen)<5000:
            batch=sorted(todo-seen)[:100]; todo.difference_update(batch)
            if not batch: break
            seen.update(batch)
            futures={pool.submit(read,u):u for u in batch}
            for fut in cf.as_completed(futures):
                u=futures[fut]
                try:
                    d=fut.result(); docs[u]=d
                    if d.get("type")=="Collection" or d.get("type")=="Feature":
                        rows.append({"id":d.get("id"),"title":d.get("title"),"license":d.get("license"),"providers":d.get("providers"),"extent":d.get("extent"),"url":u,"description":str(d.get("description",""))[:300]})
                    for l in d.get("links",[]):
                        v=urllib.parse.urljoin(u,l.get("href",""))
                        if l.get("rel") in ("child","item") and v.startswith("https://storage.googleapis.com/earthengine-stac/catalog/") and v.endswith(".json") and v not in seen: todo.add(v)
                except Exception as e: errors.append({"url":u,"error":type(e).__name__})
    write("catalog-index.json",{"source":ROOT,"retrieved_at":NOW.isoformat(),"status":"complete" if not errors and not todo else "partial","documents":len(docs),"collections":len(rows),"errors":errors,"remaining":len(todo),"datasets":sorted(rows,key=lambda x:str(x["id"]))})
    # preserve source metadata in one compressed archive to limit file count
    import gzip
    with gzip.open(OUT/"earthengine-stac.json.gz","wt",encoding="utf8") as f: json.dump(docs,f,ensure_ascii=False,separators=(",",":"))
    print("catalog",len(docs),len(rows),"errors",len(errors),"remaining",len(todo),flush=True)
def sentinel():
    import numpy as np, rasterio
    from rasterio.transform import from_bounds
    from rasterio.warp import reproject,transform_bounds,Resampling
    from PIL import Image
    # Public landscape demonstration near Grand Canyon, 5.12 km square at 10 m in local UTM.
    lon,lat=-112.14,36.06
    params=urllib.parse.urlencode({"collections":"sentinel-2-c1-l2a","bbox":f"{lon-.045},{lat-.045},{lon+.045},{lat+.045}","datetime":(NOW-dt.timedelta(days=45)).isoformat().replace("+00:00","Z")+"/"+NOW.isoformat().replace("+00:00","Z"),"limit":40})
    data=read("https://earth-search.aws.element84.com/v1/search?"+params)
    scenes=[x for x in data.get("features",[]) if all(k in x.get("assets",{}) for k in ("red","green","blue","nir"))]
    scenes.sort(key=lambda x:x.get("properties",{}).get("eo:cloud_cover",100))
    if not scenes: raise ValueError("no scenes")
    from rasterio.warp import transform
    xx,yy=transform("EPSG:4326","EPSG:32612",[lon],[lat]);x,y=xx[0],yy[0]
    bounds=(x-2560,y-2560,x+2560,y+2560); tr=from_bounds(*bounds,512,512)
    for scene in scenes[:5]:
        try:
            bands=[]
            for k in ("red","green","blue","nir"):
                a=scene["assets"][k]; href=a["href"]
                if href.startswith("s3://"): href="https://"+href[5:].split("/",1)[0]+".s3.amazonaws.com/"+href[5:].split("/",1)[1]
                dest=np.zeros((512,512),dtype="uint16")
                with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",GDAL_HTTP_TIMEOUT="25",AWS_NO_SIGN_REQUEST="YES"):
                    with rasterio.open(href) as src:
                        reproject(rasterio.band(src,1),dest,src_transform=src.transform,src_crs=src.crs,src_nodata=src.nodata,dst_transform=tr,dst_crs="EPSG:32612",dst_nodata=0,resampling=Resampling.nearest)
                bands.append(dest)
            arr=np.stack(bands)
            if (arr[0]>0).mean()<.90: continue
            tif=OUT/"sentinel2-grand-canyon-10m.tif"
            with rasterio.open(tif,"w",driver="GTiff",width=512,height=512,count=4,dtype="uint16",crs="EPSG:32612",transform=tr,nodata=0,compress="deflate",tiled=True) as dst:
                dst.write(arr)
                for i,k in enumerate(("red","green","blue","nir"),1):
                    dst.set_band_description(i,k)
                    asset=scene["assets"][k]
                    if asset.get("raster:bands"): dst.update_tags(i,source_raster_bands=json.dumps(asset["raster:bands"]))
            # Warp to web mercator before displaying via a MapLibre image source.
            bb=transform_bounds("EPSG:32612","EPSG:3857",*bounds,densify_pts=21)
            tr2=from_bounds(*bb,512,512); rgb=np.zeros((3,512,512),dtype="uint16")
            for i in range(3): reproject(arr[i],rgb[i],src_transform=tr,src_crs="EPSG:32612",src_nodata=0,dst_transform=tr2,dst_crs="EPSG:3857",dst_nodata=0,resampling=Resampling.bilinear)
            rgb=np.transpose(np.clip(rgb/3500*255,0,255).astype("uint8"),(1,2,0))
            alpha=(rgb.max(axis=2)>0).astype("uint8")*255
            png=OUT/"sentinel2-grand-canyon.png";Image.fromarray(np.dstack([rgb,alpha])).save(png)
            w,s,e,n=transform_bounds("EPSG:3857","EPSG:4326",*bb)
            return {"id":"sentinel2-grand-canyon","status":"ok","provider":"Copernicus Sentinel-2 / Element 84 Earth Search","license":"Copernicus open data; contains modified Copernicus Sentinel data","scene":scene["id"],"observed_at":scene["properties"].get("datetime"),"cloud_cover_scene":scene["properties"].get("eo:cloud_cover"),"resolution_m":10,"shape":[512,512,4],"coordinates":[[w,n],[e,n],[e,s],[w,s]],"preview":png.name,"raster":tif.name,"sha256":{png.name:digest(png),tif.name:digest(tif)},"note":"Raw source digital numbers, not calibrated reflectance unless scale/offset applied; PNG is display stretch."}
        except Exception as e: print("scene failure",scene["id"],type(e).__name__,flush=True)
    raise ValueError("no usable scene window")
def gibs():
    from PIL import Image
    import io, xml.etree.ElementTree as ET
    base="https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi"
    # One bounded browse image of North America, not a bulk tile scrape.
    layer="VIIRS_NOAA20_CorrectedReflectance_TrueColor"
    caps=ET.fromstring(get(base+"?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities"))
    layer_node=next((l for l in caps.iter() if l.tag.split("}")[-1]=="Layer" and any(x.tag.split("}")[-1]=="Name" and x.text==layer for x in l)),None)
    if layer_node is None: raise ValueError("layer absent")
    default=next((x.get("default") for x in layer_node if x.get("name")=="time" and x.get("default")),None)
    from rasterio.warp import transform_bounds
    bb=transform_bounds("EPSG:4326","EPSG:3857",-130,20,-60,55)
    for ago in (1,2,3):
        date=(NOW-dt.timedelta(days=ago)).date().isoformat()
        p={"SERVICE":"WMS","VERSION":"1.1.1","REQUEST":"GetMap","LAYERS":layer,"STYLES":"","SRS":"EPSG:3857","BBOX":",".join(map(str,bb)),"WIDTH":1024,"HEIGHT":768,"FORMAT":"image/png","TRANSPARENT":"TRUE","TIME":date}
        raw=get(base+"?"+urllib.parse.urlencode(p))
        im=Image.open(io.BytesIO(raw)).convert("RGBA")
        if im.getbbox() is None: continue
        path=OUT/"viirs-north-america.png";im.save(path)
        return {"id":"viirs-north-america","status":"ok","provider":"NASA GIBS / NOAA-20 VIIRS","license":"NASA GIBS acknowledgement; source-specific terms","requested_time":date,"observed_at":None,"coordinates":[[-130,55],[-60,55],[-60,20],[-130,20]],"preview":path.name,"sha256":{path.name:digest(path)},"note":"Browse image, requested date not independently verified pixel time."}
    raise ValueError("no usable browse image")
if __name__=="__main__":
    import sys
    mode=sys.argv[1] if len(sys.argv)>1 else "all"
    if mode in ("all","catalog"):
        try: catalog()
        except Exception as e: print("catalog error",type(e).__name__,flush=True);raise
    if mode in ("all","imagery"):
        items=[]
        for name,fn in [("sentinel2-grand-canyon",sentinel),("viirs-north-america",gibs)]:
            try: items.append(fn())
            except Exception as e: items.append({"id":name,"status":"unavailable","reason":type(e).__name__})
        write("imagery-manifest.json",{"retrieved_at":NOW.isoformat(),"images":items})
        print("imagery",[(x["id"],x["status"]) for x in items],flush=True)
