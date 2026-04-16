import urllib.request
import json
import math

overpass_url = 'http://overpass-api.de/api/interpreter'
overpass_query = """
[out:json];
area["name"="Praha"]->.searchArea;
(
  node["station"="subway"](area.searchArea);
  way["railway"="subway"](area.searchArea);
);
out body;
>;
out skel qt;
"""

print("Fetching data from OSM Overpass...")
req = urllib.request.Request(overpass_url, data=overpass_query.encode('utf-8'))
response = urllib.request.urlopen(req)
data = json.loads(response.read().decode('utf-8'))

with open('metro.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("Saved OSM data to metro.json")
