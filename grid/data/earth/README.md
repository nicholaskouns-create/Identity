# Grid × Radar — Local Earth observation library

## What is archived
- `catalog-index.json` and `earthengine-stac.json.gz`: complete traversal of the public Google Earth Engine STAC metadata hierarchy as of the first successful run (1,325 documents; 1,190 dataset entries; zero failures or unvisited links). These are metadata, not the 90+ PB of underlying data.
- `sentinel2-grand-canyon-10m.tif`: 512 × 512 × 4 uint16 bands (red, green, blue, near infrared), UTM 12N, 10 m grid. Pixel values are stored source digital numbers; consult source scale/offset before calculating physical reflectance or NDVI. Contains modified Copernicus Sentinel data.
- `sentinel2-grand-canyon.png`: display stretch reprojected to Web Mercator.
- `viirs-north-america.png`: NASA GIBS browse image for requested date, not a calibrated scientific raster. We acknowledge the use of imagery provided by NASA Global Imagery Browse Services (GIBS), part of NASA ESDIS.
- `imagery-manifest.json`: observation/request times, bounds, scene identifier and SHA-256 hashes.

## Local operation
Clone Identity and serve its root over localhost:
```sh
git clone https://github.com/nicholaskouns-create/Identity.git
cd Identity
python -m http.server 8000
```
Open http://localhost:8000/grid/radar/ and choose Local Earth observation library → Load archived imagery. The archive panel prefers repository-local assets and falls back to public static raw GitHub files. Other live layers and the online basemap may be unavailable without connectivity. For an entirely local image/catalog-only viewer use http://localhost:8000/grid/data/earth/viewer.html.

## Sources
- Google public metadata: https://storage.googleapis.com/earthengine-stac/catalog/catalog.json
- Sentinel-2 open data: https://registry.opendata.aws/sentinel-2-l2a-cogs/
- Earth Search: https://earth-search.aws.element84.com/v1
- GIBS: https://nasa-gibs.github.io/gibs-api-docs/access-basics/
- HLS: https://hls.gsfc.nasa.gov/data-access-and-tools/

Dataset licenses are independent; catalog inclusion does not grant redistribution rights. No proprietary Google Earth or Maps basemap imagery is mirrored. Full-resolution archive access is via the original publishers; this increment contains two imagery examples, not a global offline high-resolution mosaic.
