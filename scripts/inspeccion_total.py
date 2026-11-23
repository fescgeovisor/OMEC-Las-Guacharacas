import fitz
import openpyxl
import os
import glob

print("=== 1. BUSQUEDA DE TABLAS DE AVES EN PLAN PARTICIPATIVO ===")
doc_plan = fitz.open(r"C:\Users\Usuario\Downloads\OMEC_Geovisor\Documentos\PLAN PARTICIPATIVO DE RESTAURACION ECOLÓGICA Y MONITOREO_OMEC.pdf")
for pno in range(len(doc_plan)):
    text = doc_plan[pno].get_text()
    if "tabla" in text.lower() and any(k in text.lower() for k in ["ave", "especie", "gremio", "familia"]):
        for line in text.split("\n"):
            if "tabla " in line.lower():
                print(f"Pág {pno+1}: {line.strip()[:100]}")

print("\n=== 2. LECTURA DE ARBOLES RUTAS OMEC.XLSX ===")
wb_arb = openpyxl.load_workbook(r"C:\Users\Usuario\Downloads\OMEC_Geovisor\Tablas\Árboles Rutas OMEC.xlsx", data_only=True)
for sheet in wb_arb.sheetnames:
    ws = wb_arb[sheet]
    rows = list(ws.iter_rows(values_only=True))
    valid_rows = [r for r in rows[1:] if any(c is not None for c in r)]
    print(f"Hoja '{sheet}': {len(valid_rows)} registros")
    if valid_rows:
        print("  Encabezados:", rows[0][:8])
        print("  Ejemplo Fila 1:", valid_rows[0][:8])

print("\n=== 3. LECTURA DE COBERTURAS CLC ===")
wb_cob = openpyxl.load_workbook(r"C:\Users\Usuario\Downloads\OMEC_Geovisor\Tablas\Coberturas de la tierra predios OMEC.xlsx", data_only=True)
for sheet in wb_cob.sheetnames:
    ws = wb_cob[sheet]
    rows = list(ws.iter_rows(values_only=True))
    valid_rows = [r for r in rows[1:] if any(c is not None for c in r)]
    print(f"Hoja '{sheet}': {len(valid_rows)} registros")
    if valid_rows:
        print("  Encabezados:", rows[0][:8])

print("\n=== 4. LISTADO DE SHAPEFILES Y TAMAÑOS ===")
shps = glob.glob(r"C:\Users\Usuario\Downloads\OMEC_Geovisor\Cartografia\**\*.shp", recursive=True)
for s in shps:
    # Ignorar subcarpetas de Fuente_NO REVISAR y ConectividadHibacharo_2014
    if "Fuente_NO REVISAR" not in s:
        size_kb = os.path.getsize(s) / 1024
        print(f"{os.path.basename(s)} ({size_kb:.1f} KB) -> {os.path.dirname(s)}")
