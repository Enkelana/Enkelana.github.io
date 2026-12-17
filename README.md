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
  app.js                tema, scroll-spy, zbulimi gjatë rrëshqitjes
  fonts/                Playfair Display + Space Grotesk, me licencat OFL
  enkelana-laci.jpg     portreti
  card.jpg              karta 1200×630 që del kur ndahet linku shqip
  card-en.jpg           e njëjta kartë, anglisht
  media/                pamjet nga eventet, 960×540
tools/card.html         i vizaton ato karta (mjet, jo pjesë e faqes)
tools/thumbs.html       pret pamjet e eventeve në 16:9 (mjet)
```

Çdo faqe është një dokument i vetëm me seksione: Eksperienca, Projektet, Aftësitë,
Arsimi, Media dhe Kontakti. Ndërruesi i gjuhës lart djathtas kalon mes `/` dhe `/en/`.

Temat e ndritshme dhe të errëta vijnë nga `prefers-color-scheme`; butoni e mbivendos
zgjedhjen e sistemit dhe e mban mend në `localStorage`.

**Faqja funksionon e plotë pa JavaScript.** Ai shton vetëm katër gjëra: butonin e temës,
nënvizimin e seksionit aktiv te nav-i, shfaqjen graduale të blloqeve gjatë rrëshqitjes,
dhe shiritin e progresit aty ku shfletuesi nuk e bën me `animation-timeline: scroll()`.
Klasa `.reveal` vihet nga JavaScript-i, pra pa të asgjë nuk mbetet e fshehur.

Lëvizjet respektojnë `prefers-reduced-motion`. Nën 54rem nav-i i seksioneve bëhet rresht
që rrëshqet horizontalisht, në vend që të fshihet.

## Pamja

Paleta është kumbull me rozo e ar. **Tema e errët është e parazgjedhura**; varianti i
ndritshëm është e njëjta familje ngjyrash mbi krem. Të dyja kalojnë 4.5:1 te çdo tekst —
kontrasti u mat në shfletues, jo me sy.

Dekori është në tri shtresa, të gjitha `aria-hidden`:

- **njollat** — tri rrathë me `filter: blur`, që lëvizin ngadalë me `@keyframes`
- **gjurmët e qarkut** — një `<canvas>` me deri në 18 pista me kënde të drejta; mbi
  secilën rrëshqet një dritë dhe nyjet ndizen kur ajo kalon. Ndalon kur skeda shkon
  në prapavijë; ngjyrat lexohen nga tokenat, pra ndjekin temën vetë
- **korniza e portretit** — unazë ari, shkëlqim rozo dhe katër qoshe

Me `prefers-reduced-motion` njollat ngrijnë dhe canvas-i fshihet fare.

## Karta e linkut

Kur linku ndahet në LinkedIn, Facebook ose kudo tjetër, del `assets/card.jpg` —
1200×630, me emrin, rolin, adresën dhe portretin, në të njëjtat ngjyra e fonte si faqja.
E deklarojnë `og:image` me `og:image:width`/`height`, dhe `twitter:card` me vlerën
`summary_large_image`, që të dalë e plotë e jo si katror i vogël.

Secila gjuhë ka kartën e vet: faqja shqip tregon te `card.jpg`, ajo anglisht te
`card-en.jpg`.

Për ta ribërë: nis serverin lokal, hap `/tools/card.html` (ose `?lang=en`), dhe në
konsolë thirr `saveCard()` — e vizaton në `<canvas>` dhe e dërgon te serveri. Serveri që e ruan
nuk është pjesë e repo-s; një server i thjeshtë statik mjafton për ta parë, por jo
për ta ruajtur. Më e shpejtë: hap faqen, kliko me të djathtën mbi kanavacë dhe
ruaje si imazh.

## Fontet

Të dy brenda repo-s, jo nga Google Fonts: ashtu vizitorët nuk i njoftojnë një server
të tretë se e hapën faqen. Licencat janë pranë tyre, te `assets/fonts/`.

- **Playfair Display** (serif) — emri dhe titujt e seksioneve, 38 KB
- **Space Grotesk** — nëntitujt dhe koka e faqes, 22 KB

Të dy janë variabël, nënbashkësia latine, që mbulon `ë`, `ç`, `Ë`, `Ç`. Trupi i tekstit
mbetet font sistemi, pra faqja lexohet para se fontet të mbërrijnë.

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
- **Linku i LinkedIn-it** është `linkedin.com/in/enkelana-laçi`, marrë nga vetë
  profili (Public profile & URL) më 17.12.2026. Adresa `enkelana-laci98` kthen 404 —
  LinkedIn-i i pranon slug-et me shkronja jo-ASCII, pra `ç`-ja qëndron. Te HTML-ja
  shkruhet e enkoduar: `enkelana-la%C3%A7i`.
- **Linku i dashboard-it të ministrisë u hoq.** Çonte te një faqe login-i: vizitorit
  s'i shërben, dhe zbulon adresën e brendshme të sistemit.
- **Përmbajtja u shkurtua** më 17.12.2026, me kërkesë: paragrafët e gjatë u bënë
  një-dy rreshta. Burimi i saktësisë për datat e titujt është profili i LinkedIn-it.

## Licenca

Kodi është i lirë për ripërdorim. Teksti dhe portreti janë personale — jo.
