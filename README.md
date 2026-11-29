# Anexos del diseño metodológico

Vehículo funcional como proyecto formativo para consolidar los aprendizajes en Electricidad del Automóvil.

## Añadir, sustituir o eliminar anexos

La única carpeta que debes modificar es **`public/anexos/`**. Copia los PDF allí; no existe un límite de 17. Se recomienda nombrarlos `Anexo 01 - Nombre del documento.pdf`, `Anexo 02 - Nombre del documento.pdf`, etc. No tienes que editar ningún catálogo ni código. Se leen el número, el encabezado «Anexo N» de la primera página y los metadatos del PDF. Si no se puede determinar el título, se usa el nombre del archivo. Los PDF escaneados sin texto no reciben OCR: nómbralos con su título completo. Los archivos Word deben exportarse a PDF antes de subirlos. Los números de archivo permiten un orden estable.

## En GitHub Pages

1. Descomprime el ZIP. En tu repositorio existente, sustituye los archivos por los de esta versión, manteniendo la carpeta `.github` (incluye el despliegue automático). Elimina del repositorio los PDF de ejemplo anteriores, `catalog.json` y cualquier `dist` antiguo: subir archivos nuevos no borra archivos anteriores.
2. En GitHub: Settings > Pages > Build and deployment > Source > GitHub Actions. La rama del flujo es `main`.
3. Añade los PDF en `public/anexos/` y confirma los cambios (Commit changes). El flujo ejecuta pruebas, vuelve a leer los documentos y publica la página. Cada eliminación o modificación confirmada también dispara el despliegue. No hace falta editar el catálogo. Revisa Actions para ver el resultado.

La página es estática: añadir PDF únicamente a una carpeta en tu computadora no cambia el sitio en internet hasta que subas el cambio a GitHub. No subas documentos con datos personales de estudiantes u otra información que no deba ser pública.

## Ejecutar localmente (Windows)

Instala Node.js 22 y Python 3. Abre CMD en esta carpeta y ejecuta:

```cmd
npm ci
py -3 -m pip install -r requirements.txt
npm run dev
```

Abre la dirección que muestra Vite. Si `py` no existe, usa `python -m pip install -r requirements.txt`. Al añadir/eliminar PDF en `public/anexos/`, el servidor local vuelve a generar el catálogo. Para compilar: `npm run build`. Para comprobar las pruebas: `npm test`. No abras `index.html` con doble clic: es un proyecto Vue/Vite.

## Estructura

- `public/anexos/`: tus documentos PDF.
- `public/imagenes/`: logos y fotografía institucional.
- `src/`: interfaz Vue, búsqueda, favoritos, historial y visor PDF.
- `scripts/leer-anexos.py`: reconocimiento de títulos, números y archivos.
- `.github/workflows/deploy.yml`: publicación automática.

El asistente realiza búsquedas locales del catálogo; no lee todo el contenido de cada documento ni utiliza una API de IA. Favoritos e historial se guardan en el navegador.
