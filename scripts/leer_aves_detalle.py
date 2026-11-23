import fitz

doc = fitz.open(r"C:\Users\Usuario\Downloads\OMEC_Geovisor\Documentos\Anexo3.PM_OMEC_Guacharacas.pdf")
print("=== Paginas 52 a 56 ===")
for pno in range(51, 56):
    print(f"\n--- PAGINA {pno+1} ---")
    print(doc[pno].get_text())
