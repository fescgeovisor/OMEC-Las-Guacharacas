import os
import re

base = r"c:\GeoAI_MCP\portal_omec_las_guacharacas"
html_path = os.path.join(base, "index.html")

with open(html_path, "r", encoding="utf-8") as f:
    html = f.read()

srcs = re.findall(r'src=["\']([^"\']+)["\']', html)
hrefs = re.findall(r'href=["\']([^"\']+)["\']', html)

all_refs = list(dict.fromkeys(srcs + hrefs))
faltantes = 0

print("=== VERIFICACION DE ACTIVOS LOCALES ===")
for ref in all_refs:
    if ref.startswith("http") or ref.startswith("#") or ref.startswith("mailto"):
        continue
    full = os.path.normpath(os.path.join(base, ref))
    exists = os.path.exists(full)
    if not exists:
        faltantes += 1
        print(f"❌ FALTA: {ref} -> {full}")
    else:
        sz = os.path.getsize(full) / 1024
        print(f"✅ OK: {ref:45s} ({sz:.1f} KB)")

print(f"\nTotal verificados: {len(all_refs)} referencias. Faltantes: {faltantes}")
