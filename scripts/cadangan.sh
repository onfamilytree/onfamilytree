#!/bin/sh
# Cadangan harian di server ini, disimpan 14 hari. Daftar hapus disalin terpisah supaya tetap yang terbaru saat cadangan lama dipulihkan (J7).
# Cadangan di server yang sama tidak menolong kalau servernya hilang. Salinan ke tempat lain perlu disiapkan sebelum pendaftaran umum dibuka.
set -eu
umask 077
while true; do
  n=/cadangan/oft-$(date +%Y%m%d-%H%M).dump
  if pg_dump -h db -U postgres -Fc oft > "$n.sementara" && pg_restore -l "$n.sementara" > /dev/null; then
    mv "$n.sementara" "$n"; psql -h db -U postgres oft -qAtc "copy (select jenis, nomor from daftar_hapus) to stdout with csv" > /cadangan/daftar-hapus.csv
    find /cadangan -name 'oft-*.dump' -mtime +14 -delete; echo "cadangan selesai: $(ls /cadangan/oft-*.dump | wc -l) file"
  else rm -f "$n.sementara"; echo "CADANGAN GAGAL"; fi
  sleep 86400
done
