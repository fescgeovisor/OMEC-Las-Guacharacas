import fitz
import os

pdfs = [
    r"C:\Users\Usuario\Downloads\OMEC_Geovisor\Documentos\Brochure OMEC 2026.pdf",
    r"C:\Users\Usuario\Downloads\OMEC_Geovisor\Documentos\Anexo3.PM_OMEC_Guacharacas.pdf",
    r"C:\Users\Usuario\Downloads\OMEC_Geovisor\Documentos\PLAN PARTICIPATIVO DE RESTAURACION ECOLÓGICA Y MONITOREO_OMEC.pdf"
]

keywords = ["Ortalis garrula", "gremio", "migratoria", "listado de especies de aves", "inventario de fauna"]

for pdf in pdfs:
    print("="*50)
    print("Examinando:", os.path.basename(pdf))
    doc = fitz.open(pdf)
    matches = 0
    for page_num in range(len(doc)):
        text = doc[page_num].get_text()
        found = [kw for kw in keywords if kw.lower() in text.lower()]
        if found:
            matches += 1
            if matches <= 5:
                print(f"Pagina {page_num+1}: Coincidencias {found}")
                for line in text.split("\n"):
                    if any(kw.lower() in line.lower() for kw in found):
                        print("  ->", line.strip()[:100])
    print(f"Total paginas coincidentes: {matches} de {len(doc)}")
