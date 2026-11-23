import os
import glob

base = r"C:\Users\Usuario\Downloads\OMEC_Geovisor\Cartografia\Ajustes_Diciembre 2024\Shapefiles"
print("Listando en:", base)
for root, dirs, files in os.walk(base):
    for f in files:
        if f.endswith(".shp"):
            full = os.path.join(root, f)
            print(f"SHP: {full} | Existe: {os.path.exists(full)}")
