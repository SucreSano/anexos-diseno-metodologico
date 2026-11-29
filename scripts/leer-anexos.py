"""Genera el manifiesto de PDF leyendo títulos y números; no modifica documentos."""
import json, re, sys, unicodedata
from pathlib import Path
from pypdf import PdfReader

NUM = re.compile(r'^\s*anexo\s*(?:n[.°ºo]*\s*)?(\d+)\s*[:.\-–—]?\s*(.*)$', re.I)

def limpio(s):
    return ' '.join(str(s or '').split()).strip(' :-–—')

def usable(s):
    return 3 <= len(s) <= 180 and bool(re.search(r'[A-Za-zÁÉÍÓÚÑáéíóúñ]', s)) and not re.match(r'^(microsoft word|documento\d*|untitled|sin t[ií]tulo|scanner|cam scanner|camscanner|adobe scan|www\.|https?://|p[aá]gina\s*\d+)', s, re.I)

def datos(archivo):
    nombre = limpio(re.sub(r'[_-]+', ' ', archivo.stem))
    numero, titulo, fuente = None, nombre, 'archivo'
    encabezado = None
    m = NUM.match(nombre)
    if m: numero = int(m[1])
    try:
        pdf = PdfReader(archivo, strict=False)
        meta = limpio((pdf.metadata or {}).get('/Title', ''))
        lineas = [limpio(x) for x in (pdf.pages[0].extract_text() or '').splitlines() if limpio(x)] if len(pdf.pages) else []
        for i, linea in enumerate(lineas[:18]):
            n = NUM.match(linea)
            if n:
                numero = numero if numero is not None else int(n[1])
                candidato = limpio(n[2])
                if not candidato and i+1 < len(lineas) and usable(lineas[i+1]): candidato = lineas[i+1]
                if usable(candidato): encabezado = candidato
                break
        if encabezado:
            titulo, fuente = encabezado, 'encabezado'
        elif usable(meta) and not re.fullmatch(r'anexo\s*\d+', meta, re.I):
            titulo, fuente = meta, 'metadatos'
        elif lineas and (not m or not m[2]):
            # Si el archivo sólo lleva el número, busca una primera línea breve y significativa.
            for linea in lineas[:5]:
                if usable(linea) and not NUM.match(linea):
                    titulo, fuente = linea, 'primera página'
                    break
    except Exception as exc:
        print(f'Aviso: {archivo.name}: {exc}; se usa el nombre de archivo.', file=sys.stderr)
    t = NUM.match(titulo)
    if t:
        if numero is None: numero = int(t[1])
        titulo = limpio(t[2])
    if numero is not None:
        titulo = f'Anexo {numero}' + (f'. {titulo}' if titulo else '')
    elif not titulo:
        titulo = nombre
    return dict(id=archivo.stem, file=archivo.name, titulo=titulo, numero=numero, categoria='General', anio=0, descripcion='', etiquetas=[], autor='', demo=False, fuente=fuente)

def generar(directorio):
    archivos = [p for p in directorio.iterdir() if p.is_file() and p.suffix.lower()=='.pdf'] if directorio.exists() else []
    anexos = [datos(p) for p in archivos]
    anexos.sort(key=lambda a: (a['numero'] if a['numero'] is not None else float('inf'), unicodedata.normalize('NFKD', a['titulo']).casefold(), a['file']))
    return {'anexos': anexos, 'demo': False}

if __name__=='__main__':
    print(json.dumps(generar(Path(sys.argv[1])), ensure_ascii=True))
