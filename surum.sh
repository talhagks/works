#!/bin/sh
# Yayından önce çalıştır: her .js bağlantısına içeriğinin özetini ekler, tarayıcı eski kodla yeni sayfayı karıştırmaz.
cd "$(dirname "$0")" || exit 1
for f in places photos walks harita ilham app; do
  v=$(sha1sum "$f.js" | cut -c1-8)
  sed -i -E "s#src=\"$f\.js(\?v=[0-9a-f]+)?\"#src=\"$f.js?v=$v\"#" index.html
done
