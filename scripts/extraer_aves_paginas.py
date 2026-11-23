import fitz

doc = fitz.open(r"C:\Users\Usuario\Downloads\OMEC_Geovisor\Documentos\Anexo3.PM_OMEC_Guacharacas.pdf")
print("Total paginas:", len(doc))

for pno in range(48, 70):
    text = doc[pno].get_text()
    first_lines = text.strip().split("\n")[:4]
    print(f"--- Pagina {pno+1} ---")
    print(" | ".join(first_lines))
    if "tabla" in text.lower() or "orden" in text.lower() or "familia" in text.lower():
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        for l in lines[:8]:
            print("   ", l)
