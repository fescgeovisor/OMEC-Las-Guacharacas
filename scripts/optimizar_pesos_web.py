import os
import json
import math

GEOJSON_DIR = r"c:\GeoAI_MCP\portal_omec_las_guacharacas\data\geojson"
JS_DIR = r"c:\GeoAI_MCP\portal_omec_las_guacharacas\data\js"

def simplify_coords(coords, min_dist=0.00008):
    if not coords: return coords
    if isinstance(coords[0], (int, float)):
        return [round(coords[0], 5), round(coords[1], 5)]
    
    # Si es lista de puntos [ [x, y], [x, y], ... ]
    if isinstance(coords[0], list) and len(coords[0]) == 2 and isinstance(coords[0][0], (int, float)):
        if len(coords) <= 3:
            return [[round(p[0], 5), round(p[1], 5)] for p in coords]
        new_coords = [coords[0]]
        for p in coords[1:-1]:
            last = new_coords[-1]
            dx = p[0] - last[0]
            dy = p[1] - last[1]
            if (dx*dx + dy*dy) >= (min_dist * min_dist):
                new_coords.append(p)
        new_coords.append(coords[-1])
        return [[round(p[0], 5), round(p[1], 5)] for p in new_coords]
        
    return [simplify_coords(c, min_dist) for c in coords]

def optimize_layer(json_name, js_name, var_name, min_dist=0.00009):
    json_path = os.path.join(GEOJSON_DIR, json_name)
    js_path = os.path.join(JS_DIR, js_name)
    
    if not os.path.exists(json_path): return
    
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)
        
    for feat in data.get("features", []):
        geom = feat.get("geometry", {})
        if "coordinates" in geom:
            geom["coordinates"] = simplify_coords(geom["coordinates"], min_dist=min_dist)
            
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(data, f, separators=(',', ':'), ensure_ascii=False)
        
    with open(js_path, "w", encoding="utf-8") as f:
        f.write(f"const {var_name} = {json.dumps(data, separators=(',', ':'), ensure_ascii=False)};\n")
        
    size_kb = os.path.getsize(json_path) / 1024
    print(f"Optimizada {json_name}: {size_kb:.1f} KB")

print("Optimizando capas para cumplir límite estricto < 2 MB...")
optimize_layer("zonificacion_agroambiental.geojson", "data_zonificacion.js", "DATA_ZONIFICACION", min_dist=0.00010)
optimize_layer("coberturas_tierra_clc.geojson", "data_coberturas.js", "DATA_COBERTURAS", min_dist=0.00012)
