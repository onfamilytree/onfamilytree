# OnFamilyTree

English | [Bahasa Indonesia](README.id.md)

A family tree that is confirmed by the family itself. Live at [onfamilytree.com](https://onfamilytree.com), licensed under AGPL-3.0.

Many families once kept written records. Then the children moved away, the books stayed in someone's cupboard, and the people who remembered the names grew old. OnFamilyTree helps families put those records back together.

## What it does

- **Family tree.** Start with three names and invite relatives to fill in the rest. Living people appear with their full name only after they agree.
- **Confirmed by relatives.** People are verified by their own family, not by uploading an ID.
- **A page for every surname.** For example `nasution.onfamilytree.com`. It opens once five close relatives from one family have joined.
- **Ancestor stories and old photos**, written by the family and confirmed by another relative.
- **Distant relatives.** See how two people are related through a shared ancestor.
- **Matchmaking with two checks.** Whether you are related, and whether the person is married.
- **End-to-end encrypted chat**, teen accounts that need a parent's approval, phone notifications, and six languages.

The site is in a closed trial, so sign-up is limited to invited email addresses.

## Run it locally

You need Docker.

```sh
cp .env.example .env     # fill in the secrets, the file explains how
docker compose up -d --build db pasang situs pekerja
```

Open http://localhost:3000. While `SMTP_URL` is empty, no email is sent. To sign in without email, stop the worker (`docker compose stop pekerja`) and read the code from the database:

```sh
docker compose exec db psql -U postgres oft -c "select ke, isi from surat order by dibuat desc limit 1"
```

## Releases

Work goes to `main`. A server set up with `scripts/vps.sh otomatis` installs only what is on the `rilis` branch, checks it every 5 minutes, and returns to the previous version if the new one does not start.

## Tests

```sh
npm ci
npm test                 # starts a temporary PostgreSQL, or uses DATABASE_UJI_URL
npm run types && npm run build
```

## Where things are

The code uses Indonesian names. This table explains the folders, and the glossary below covers the words you will meet most.

| Folder | Contents |
| --- | --- |
| `src/aturan` | Rules, with no database access |
| `src/layanan` | Services: tree, verification, marriage, surnames, privacy, email |
| `src/gambar` | Tree layout and the path between relatives |
| `src/kamus` | Translations. The key is the Indonesian sentence |
| `app` | Screens |
| `app/api` | One entry point for every request |
| `db` | Tables and permissions. Files run in order |
| `uji` | Tests |

| Word | Meaning |
| --- | --- |
| orang, akun | person, account |
| marga | surname or clan |
| pohon | tree |
| kerabat, saudara | relative, sibling or relative |
| ortu, anak | parent, child |
| nikah, lajang, jodoh | marriage, single, matchmaking |
| undang, izin, setuju | invite, permission, agree |
| kabar, surat | notification, email |
| petugas, relawan | staff, volunteer |

## Two rules that matter most

1. A person's name may leave the server only through the `saring` function in `src/layanan/pohon.ts`.
2. Public pages use the `oft_publik` database account, which cannot read the table of people.

Installing on a server, surname addresses, and restoring backups are described in the [Indonesian README](README.id.md). The full product plan is in [docs/PRD.md](docs/PRD.md) (Indonesian), and the status of each feature is in [STATUS.md](STATUS.md).

## Help out

You do not need to write code. See [CONTRIBUTING.md](CONTRIBUTING.md).
