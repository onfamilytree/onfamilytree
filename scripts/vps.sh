#!/usr/bin/env bash
# Memasang atau memperbarui OnFamilyTree di VPS Ubuntu yang sudah berisi Docker. Jalankan sebagai root.
#   vps.sh                      pasang atau perbarui
#   vps.sh izinkan a@b.c ...    menambah email yang boleh masuk selama masa uji
# Kata sandi dibuat di server ini, disimpan di .env, dan tidak pernah ditampilkan.
set -euo pipefail
main() {
  local arah=/opt/onfamilytree sumber=https://github.com/onfamilytree/onfamilytree.git
  [ "$(id -u)" = 0 ] || { echo "Jalankan sebagai root"; exit 1; }
  docker compose version >/dev/null || { echo "Docker belum terpasang"; exit 1; }
  if [ "${1:-}" = izinkan ]; then
    shift; cd "$arah"; local e lama
    for e in "$@"; do
      [[ "$e" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]] || { echo "Bukan alamat email: $e"; exit 1; }
      lama=$(grep '^EMAIL_UJI=' .env | cut -d= -f2-)
      [[ ",$lama," == *",$e,"* ]] || sed -i "s|^EMAIL_UJI=.*|EMAIL_UJI=$lama,$e|" .env
    done
    docker compose up -d situs; echo "Selesai. Email yang diizinkan sudah diperbarui."; return
  fi
  command -v git >/dev/null || { apt-get update -q; apt-get install -yq git; }
  if [ -d "$arah/.git" ]; then git -C "$arah" pull --ff-only -q; else git clone -q --depth 1 "$sumber" "$arah"; fi
  cd "$arah"
  if [ ! -f .env ]; then
    ( umask 077
      sed -e "s|^SITUS_URL=.*|SITUS_URL=https://onfamilytree.com|" \
          -e "s|^BETTER_AUTH_SECRET=.*|BETTER_AUTH_SECRET=$(openssl rand -hex 32)|" \
          -e "s|^SANDI_ADMIN=.*|SANDI_ADMIN=$(openssl rand -hex 24)|" \
          -e "s|^SANDI_APP=.*|SANDI_APP=$(openssl rand -hex 24)|" \
          -e "s|^SANDI_PUBLIK=.*|SANDI_PUBLIK=$(openssl rand -hex 24)|" \
          -e "s|^EMAIL_UJI=.*|EMAIL_UJI=tertutup@onfamilytree.invalid|" .env.example > .env )
  fi
  # RAM 4 GB kadang kurang saat membangun
  if [ -z "$(swapon --show)" ] && [ ! -f /swapfile ]; then
    fallocate -l 2G /swapfile; chmod 600 /swapfile; mkswap /swapfile >/dev/null; swapon /swapfile; echo '/swapfile none swap sw 0 0' >> /etc/fstab
  fi
  docker compose up -d --build
  docker image prune -f >/dev/null
  curl -fsS --retry 30 --retry-delay 2 --retry-all-errors -o /dev/null http://127.0.0.1:3000 && echo "SIAP: aplikasi berjalan"
  docker compose ps --format '{{.Service}} {{.State}}'
}
main "$@"
