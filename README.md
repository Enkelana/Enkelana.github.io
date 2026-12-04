# Enkelana.github.io

Sajti personal i **Enkelana Laçit** — CV / portofol, shqip dhe anglisht.

Live: **https://enkelana.github.io/**

HTML, CSS dhe pak JavaScript. Pa framework, pa build, pa varësi. Çfarë ke në dosje
është çfarë shkon në server.

## Struktura

```
index.html              faqja shqip
en/index.html           faqja anglisht
assets/
  style.css             një fletë stili për të dyja faqet
  app.js                ndërrimi i temës (e ruan zgjedhjen në localStorage)
  enkelana-laci.jpg     portreti
```

Çdo faqe është një dokument i vetëm me seksione: Profili, Eksperienca, Projektet,
Aftësitë, Arsimi dhe Kontakti. Ndërruesi i gjuhës lart djathtas kalon mes `/` dhe `/en/`.

Temat e ndritshme dhe të errëta vijnë nga `prefers-color-scheme`; butoni e mbivendos
zgjedhjen e sistemit dhe e mban mend. Faqja funksionon edhe pa JavaScript — vetëm
butoni i temës nuk vepron.

## Si e hap lokal

Dy mënyra. Më e shpejta — klikim dyfish mbi `index.html`. Ose një server lokal, që
shtigjet dhe `fetch` të sillen si në prodhim:

```powershell
npx --yes serve . -l 4321
```

Pastaj hap `http://localhost:4321`.

## Si publikohet

Repo-ja është e emërtuar `Enkelana.github.io`, pra GitHub Pages e shërben si *user
site* te rrënja e domainit. **Çdo push te `main` e përditëson sajtin brenda një minute**
— nuk ka hap build dhe nuk ka workflow.

```powershell
git push
```

Gjendja e deploy-it shihet te Settings → Pages, ose:

```powershell
gh api repos/Enkelana/Enkelana.github.io/pages/builds/latest
```

### Domain i vetin

Nëse më vonë do një domain tënd (p.sh. `enkelana.al`):

1. Shto një skedar `CNAME` te rrënja e repo-s me domainin brenda, një rresht.
2. Te regjistruesi i domainit vendos një `CNAME` drejt `enkelana.github.io`
   (ose, për domainin pa `www`, katër A record-e drejt IP-ve të GitHub Pages).
3. Te Settings → Pages shëno domainin dhe ndiz *Enforce HTTPS*.
4. Zëvendëso `https://enkelana.github.io` te `<head>` i të dyja faqeve — një
   `canonical` dhe tre `alternate`.

### Host tjetër

Sajti është statik, pra Netlify, Cloudflare Pages, Vercel ose një droplet me Caddy
e mbajnë njësoj. Për Caddy:

```
enkelana.al {
    root * /var/www/enkelana-site
    file_server
    encode zstd gzip
}
```

## Vendime që janë marrë me vetëdije

- **CV-ja në PDF nuk është në repo.** Përmbante numrin e telefonit dhe repo-ja është
  publike. Nëse do të shtohet një buton shkarkimi, fillimisht duhet një version i
  CV-së pa numrin, te `assets/`, dhe një link te hero-ja e të dyja faqeve.
- **Referencat nuk janë në faqe** — përmbanin email-in e një personi të tretë.
- **Nuk ka menu mobile.** Nën 46rem nav-i i seksioneve fshihet; faqja mbetet një
  scroll i vetëm, pra nuk humbet asgjë.
- **Linku i LinkedIn-it** pikon te `linkedin.com/in/enkelana-laci98`. URL-ja ashtu
  siç ishte shkruar te CV-ja (`enkelanalaçi98`) kthen 404 — LinkedIn-i i bën slug-et
  vetëm me ASCII, pra pa `ç`, dhe me vizë. Varianti i përdorur ekziston (kthen
  authwall, jo 404), por nuk shihet dot pa qenë i kyçur, pra meriton një konfirmim.

## Licenca

Kodi është i lirë për ripërdorim. Teksti dhe portreti janë personale — jo.
