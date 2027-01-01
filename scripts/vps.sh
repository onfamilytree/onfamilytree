#!/usr/bin/env bash
# Memasang atau memperbarui OnFamilyTree di VPS Ubuntu yang sudah berisi Docker. Jalankan sebagai root.
#   vps.sh                      pasang atau perbarui
#   vps.sh buka                 membuka pendaftaran untuk semua orang
#   vps.sh tutup                hanya email yang diizinkan dan pembawa tautan undangan yang bisa mendaftar
#   vps.sh izinkan a@b.c ...    menambah email yang boleh masuk selama ditutup
#   vps.sh email halo@b.c       menyambungkan kotak surat Hostinger, kata sandinya ditanyakan dan tidak terlihat
#   vps.sh otomatis             server memeriksa cabang `rilis` setiap 5 menit dan memasangnya sendiri
#   vps.sh otomatis mati        menghentikannya
#   vps.sh google               menyambungkan masuk lewat Google, Client ID dan secret ditanyakan
#   vps.sh admin a@b.c          menjadikan pemilik email ini admin, setelah ia mendaftar di situs
# Kata sandi dibuat di server ini, disimpan di .env, dan tidak pernah ditampilkan.
set -euo pipefail
# Membaca isian rahasia ke `sandi`. Tiap huruf tampil sebagai bintang, supaya kelihatan bahwa ketikannya masuk
rahasia() {
  local h; sandi=''
  printf '%s, lalu Enter (tampil sebagai bintang): ' "$1"
  while IFS= read -rsn1 h && [ -n "$h" ]; do
    case "$h" in
      $'\177'|$'\b') if [ -n "$sandi" ]; then sandi="${sandi%?}"; printf '\b \b'; fi ;;
      *) sandi+="$h"; printf '*' ;;
    esac
  done; echo
}
main() {
  local arah=/opt/onfamilytree sumber=https://github.com/onfamilytree/onfamilytree.git
  [ "$(id -u)" = 0 ] || { echo "Jalankan sebagai root"; exit 1; }
  docker compose version >/dev/null || { echo "Docker belum terpasang"; exit 1; }
  if [ "${1:-}" = buka ] || [ "${1:-}" = tutup ]; then
    cd "$arah"; sed -i '/^TERTUTUP=/d' .env; [ "$1" = buka ] || echo 'TERTUTUP=ya' >> .env
    docker compose up -d situs; echo "Selesai. Pendaftaran di$1."; return
  fi
  if [ "${1:-}" = izinkan ]; then
    shift; cd "$arah"; local e lama
    for e in "$@"; do
      [[ "$e" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]] || { echo "Bukan alamat email: $e"; exit 1; }
      lama=$(grep '^EMAIL_UJI=' .env | cut -d= -f2-)
      [[ ",$lama," == *",$e,"* ]] || sed -i "s|^EMAIL_UJI=.*|EMAIL_UJI=$lama,$e|" .env
    done
    docker compose up -d situs; echo "Selesai. Email yang diizinkan sudah diperbarui."; return
  fi
  if [ "${1:-}" = fitur ]; then
    local ya; case "${3:-}" in nyala) ya=true ;; mati) ya=false ;; *) ya='' ;; esac
    [[ "${2:-}" =~ ^(jodoh|remaja)$ && -n "$ya" ]] || { echo "Tulis misalnya: vps.sh fitur jodoh nyala"; exit 1; }
    cd "$arah"; docker compose exec -T db psql -U postgres oft -qc "update fitur set nyala=$ya where nama='$2'"; echo "Selesai. Fitur $2 sekarang $3."; return
  fi
  if [ "${1:-}" = admin ]; then
    [[ "${2:-}" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]] || { echo "Tulis emailnya, misalnya: vps.sh admin nama@contoh.com"; exit 1; }
    cd "$arah"; local n
    n=$(docker compose exec -T db psql -U postgres oft -tAc "with x as (update akun set peran='admin' where id=(select id from \"user\" where lower(email)=lower('$2')) returning 1) select count(*) from x")
    if [ "$n" = 1 ]; then echo "Selesai. $2 sekarang admin."; else echo "Email ini belum punya akun di situs."; exit 1; fi
    return
  fi
  if [ "${1:-}" = google ]; then
    cd "$arah"; local nomor sandi; read -rp 'Tempel Client ID, lalu Enter: ' nomor; nomor=$(printf %s "$nomor" | tr -d '[:space:]')
    [[ "$nomor" =~ ^[A-Za-z0-9._-]+\.apps\.googleusercontent\.com$ ]] || { echo "Client ID berakhiran .apps.googleusercontent.com. Tidak ada yang diubah."; exit 1; }
    rahasia 'Tempel Client secret'; sandi=$(printf %s "$sandi" | tr -d '[:space:]')
    [[ "$sandi" =~ ^[A-Za-z0-9_-]{20,}$ ]] || { echo "Client secret tidak lengkap. Tidak ada yang diubah."; exit 1; }
    sed -i -e '/^GOOGLE_CLIENT_ID=/d' -e '/^GOOGLE_CLIENT_SECRET=/d' .env; printf 'GOOGLE_CLIENT_ID=%s\nGOOGLE_CLIENT_SECRET=%s\n' "$nomor" "$sandi" >> .env
    docker compose up -d situs; echo "Selesai. Tombol Lanjut dengan Google sudah tampil."; return
  fi
  if [ "${1:-}" = email ]; then
    local kotak="${2:-}" sandi aman
    [[ "$kotak" =~ ^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]] || { echo "Tulis alamatnya, misalnya: vps.sh email halo@onfamilytree.com"; exit 1; }
    cd "$arah"
    rahasia "Ketik kata sandi $kotak"
    [ -n "$sandi" ] || { echo "Kata sandi kosong, tidak ada yang diubah."; exit 1; }
    # Dikodekan untuk alamat SMTP: hanya huruf, angka, dan %XX yang tersisa
    aman=$(printf %s "$sandi" | od -An -v -tx1 | tr -d ' \n' | sed 's/../%&/g'); unset sandi
    sed -i -e '/^SMTP_URL=/d' -e '/^SURAT_DARI=/d' .env
    printf 'SMTP_URL=smtps://%s:%s@smtp.hostinger.com:465\nSURAT_DARI=OnFamilyTree <%s>\n' "${kotak/@/%40}" "$aman" "$kotak" >> .env
    docker compose up -d pekerja
    docker compose exec -T pekerja node -e 'require("nodemailer").createTransport(process.env.SMTP_URL).verify().then(()=>console.log("SIAP: kotak surat tersambung"),(e)=>{console.log("GAGAL: "+(e.code||"")+" "+(e.responseCode||""));process.exit(1)})'
    return
  fi
  if [ "${1:-}" = otomatis ]; then
    if [ "${2:-}" = mati ]; then systemctl disable --now onfamilytree-rilis.timer 2>/dev/null || true; echo "Selesai. Pembaruan otomatis dimatikan."; return; fi
    printf '[Unit]\nDescription=Memasang rilis baru OnFamilyTree\nAfter=docker.service\n[Service]\nType=oneshot\nTimeoutStartSec=40min\nExecStart=/bin/bash %s/scripts/vps.sh periksa\n' "$arah" > /etc/systemd/system/onfamilytree-rilis.service
    printf '[Unit]\nDescription=Memeriksa rilis OnFamilyTree setiap 5 menit\n[Timer]\nOnBootSec=3min\nOnUnitInactiveSec=5min\n[Install]\nWantedBy=timers.target\n' > /etc/systemd/system/onfamilytree-rilis.timer
    systemctl daemon-reload; systemctl enable --now onfamilytree-rilis.timer; systemctl start --no-block onfamilytree-rilis.service; echo "Selesai. Hanya versi di cabang rilis yang dipasang."; return
  fi
  # Cabang utama tidak pernah dipasang otomatis. Yang dipasang hanya versi yang sengaja dipindahkan ke cabang rilis.
  if [ "${1:-}" = periksa ]; then
    exec 9>/var/lock/onfamilytree.lock; flock -n 9 || return 0; export SUDAH_TERKUNCI=1
    cd "$arah"; local baru lama catatan=/var/lib/onfamilytree; mkdir -p "$catatan"
    git fetch -q "$sumber" refs/heads/rilis || { echo "Cabang rilis belum bisa dibaca"; return; }
    baru=$(git rev-parse FETCH_HEAD); lama=$(git rev-parse HEAD)
    [ "$baru" != "$(cat "$catatan/rilis" 2>/dev/null)" ] || return 0 # setiap rilis dicoba sekali, juga kalau gagal
    echo "$baru" > "$catatan/rilis"; [ "$baru" != "$lama" ] || return 0
    echo "Memasang $baru"; git checkout -q -B main "$baru"
    if bash scripts/vps.sh terapkan; then return; fi
    echo "GAGAL: kembali ke $lama"; git checkout -q -B main "$lama"; bash scripts/vps.sh terapkan; return 1
  fi
  [ -n "${SUDAH_TERKUNCI:-}" ] || { exec 9>/var/lock/onfamilytree.lock; flock -w 2400 9; } # pemasangan dari terminal dan yang otomatis bergantian
  command -v git >/dev/null || { apt-get update -q; apt-get install -yq git; }
  if [ "${1:-}" = terapkan ]; then :; elif [ -d "$arah/.git" ]; then git -C "$arah" pull --ff-only -q; else git clone -q --depth 1 "$sumber" "$arah"; fi
  cd "$arah"
  if [ ! -f .env ]; then
    ( umask 077
      sed -e "s|^SITUS_URL=.*|SITUS_URL=https://onfamilytree.com|" \
          -e "s|^BETTER_AUTH_SECRET=.*|BETTER_AUTH_SECRET=$(openssl rand -hex 32)|" \
          -e "s|^SANDI_ADMIN=.*|SANDI_ADMIN=$(openssl rand -hex 24)|" \
          -e "s|^SANDI_APP=.*|SANDI_APP=$(openssl rand -hex 24)|" \
          -e "s|^SANDI_PUBLIK=.*|SANDI_PUBLIK=$(openssl rand -hex 24)|" \
          -e "s|^TERTUTUP=.*|TERTUTUP=ya|" \
          -e "s|^EMAIL_UJI=.*|EMAIL_UJI=tertutup@onfamilytree.invalid|" .env.example > .env )
  fi
  # RAM 4 GB kadang kurang saat membangun
  if [ -z "$(swapon --show)" ] && [ ! -f /swapfile ]; then
    fallocate -l 2G /swapfile; chmod 600 /swapfile; mkswap /swapfile >/dev/null; swapon /swapfile; echo '/swapfile none swap sw 0 0' >> /etc/fstab
  fi
  export VERSI; VERSI=$(git rev-parse --short HEAD)
  docker compose up -d --build
  docker compose up -d --force-recreate --no-deps pintu # Caddyfile yang baru dibaca saat dinyalakan ulang
  docker image prune -f >/dev/null
  docker builder prune -f --filter until=72h >/dev/null 2>&1 || true; docker builder prune -f --max-used-space 4GB >/dev/null 2>&1 || docker builder prune -f --keep-storage 4GB >/dev/null 2>&1 || true # sisa pembangunan bisa memenuhi disk
  curl -fsS --retry 30 --retry-delay 2 --retry-all-errors -o /dev/null http://127.0.0.1:3000; echo "SIAP: aplikasi berjalan, versi $VERSI"
  docker compose ps --format '{{.Service}} {{.State}}'
}
main "$@"
