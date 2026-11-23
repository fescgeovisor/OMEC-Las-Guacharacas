import fitz

doc = fitz.open(r"C:\Users\Usuario\Downloads\OMEC_Geovisor\Documentos\PLAN PARTICIPATIVO DE RESTAURACION ECOLÓGICA Y MONITOREO_OMEC.pdf")
print("Total paginas PLAN PARTICIPATIVO:", len(doc))

for pno in range(len(doc)):
    text = doc[pno].get_text()
    if "tabla" in text.lower() and ("ave" in text.lower() or "especie" in text.lower() or "gremio" in text.lower()):
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        print(f"Pagina {pno+1}:")
        for l in lines[:5]:
            print("  ", l)
