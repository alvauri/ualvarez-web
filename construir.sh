#!/bin/sh
# Arma la carpeta «publico» con lo único que se publica en Cloudflare.
# Es una lista cerrada a propósito: lo que no está acá (CLAUDE.md, .claude/, borradores, PDF internos) no sale a internet.
# La corre Wrangler antes de cada publicación («build» en wrangler.jsonc), que después sube solo «publico».
set -eu
rm -rf publico
mkdir -p publico/assets
cp ./*.html _headers robots.txt sitemap.xml publico/
cp -R assets/css assets/js assets/marca assets/trabajos publico/assets/
cp assets/og.png publico/assets/
echo "Listo: $(find publico -type f | wc -l) archivos en publico/"
