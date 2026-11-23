import fitz

doc = fitz.open(r"C:\Users\Usuario\Downloads\OMEC_Geovisor\Documentos\Anexo3.PM_OMEC_Guacharacas.pdf")
print("Total paginas:", len(doc))

for pno in range(115, len(doc)):
    text = doc[pno].get_text()
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    header = " | ".join(lines[:3]) if lines else "VACIA"
    print(f"Pag {pno+1}: {header[:120]}")
    # Si contiene aves o lista de especies
    if any(k in text.lower() for k in ["listado", "anexo", "trochili", "tyrannid", "columbid", "ortalis", "aves"]):
        for l in lines[:6]:
            print("   ->", l)
