# RxVerify

Check whether a medicine is registered with NAFDAC by reading the registration number off its pack.

RxVerify is a website built with Next.js. You photograph a medicine pack (or type the number), the
site finds the NAFDAC Registration Number (NRN) on it, and then sends you to the official
[NAFDAC Greenbook](https://greenbook.nafdac.gov.ng/) to look it up. You record what the Greenbook
showed, and the site keeps a history of your checks in your browser.

## What it can and can't tell you

- **A listed number means NAFDAC registered a product with that number.** It does not prove the pack
  in your hand is genuine. NAFDAC has issued alerts about falsified medicines printed with real
  registration numbers, so the site also tells users to check the details, packaging and seller.
- **RxVerify does not decide whether a medicine is registered.** NAFDAC doesn't publish a public
  Greenbook API, so the site doesn't invent an answer. The Greenbook makes the decision, and the user
  reports what it showed.
- **This is not medical advice.** The site gives no dosing or treatment information.

## Features

- Take or upload a photo of the pack. Text is read **in the browser** with
  [Tesseract.js](https://github.com/naptha/tesseract.js), and the photo is never uploaded.
- Finds NRNs in the text, including common misreads (`O4-O758` → `04-0758`), and skips expiry
  dates and batch numbers.
- Type the number instead if there's no camera or the photo is poor.
- One click copies the number and opens the Greenbook in a new tab.
- Check history saved in the browser (localStorage), with a confirmation before it's cleared.
- If a product isn't listed, the site gives a "don't take it yet" warning and NAFDAC's complaints line.

## Getting started

Requirements: Node.js 20.9 or later (22 recommended, see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:3000
```

The first photo scan downloads the OCR engine and English language data (about 10 MB) from a CDN.
After that the browser caches them.

> On a phone, "Take a photo" opens the camera. On a computer it opens a file picker. To use the
> camera on a phone, open the site over HTTPS, for example after deploying it.

## Scripts

| Command             | What it does                                      |
| ------------------- | ------------------------------------------------- |
| `npm run dev`       | Run the development server                        |
| `npm run build`     | Build the static website into `out/`              |
| `npm start`         | Serve the built `out/` folder locally             |
| `npm test`          | Run the unit tests (Vitest)                       |
| `npm run typecheck` | Type-check with TypeScript                        |
| `npm run lint`      | Lint with ESLint (Next.js config)                 |
| `npm run format`    | Format with Prettier                              |
| `npm run check`     | Typecheck, lint, format check and tests in one go |

## Deploying

`npm run build` writes a fully static website to `out/`, with no server needed. Any of these work:

- **Vercel:** import the GitHub repo. It detects Next.js automatically.
- **Netlify:** import the repo with build command `npm run build` and publish directory `out`.
  Alternatively, drag the `out` folder onto [Netlify Drop](https://app.netlify.com/drop).
- **Any web host or cPanel:** upload the contents of `out/`.

## Project structure

```
src/
  app/
    layout.tsx          Site header, footer and metadata
    page.tsx            Home
    check/page.tsx      Photo + number entry
    result/page.tsx     Greenbook hand-off and outcome
    history/page.tsx    Saved checks
  components/
    CheckForm.tsx       Photo upload, OCR progress, number confirmation
    ResultView.tsx      Greenbook link, outcome buttons and guidance
    HistoryList.tsx     History list (reads localStorage)
    SiteHeader.tsx      Navigation
    ui.tsx              Card, Callout and button styles
  lib/
    nrn.ts              Finding and normalising NAFDAC numbers
    ocr.ts              In-browser OCR with Tesseract.js
    storage.ts          Check history in localStorage
    nafdac.ts           Official NAFDAC links
    __tests__/          Unit tests
```

## How number detection works

NRNs look like `04-0758`, `A4-1234`, `A11-0459` or `A11-101363`: a prefix (two digits, or a
letter and one or two digits), a hyphen, then four to six digits. `src/lib/nrn.ts`:

1. Scans the text for anything with that shape.
2. Skips matches that follow `EXP`, `MFG`, `BATCH`, `LOT` and similar labels.
3. Puts matches that follow `NAFDAC`, `NRN` or `REG` first.
4. Corrects letters OCR often mistakes for digits (`O`→`0`, `I`/`l`→`1`, `S`→`5`).

The user always confirms the number before it's used.

## Tech stack

Next.js 16 (App Router, static export) · React 19 · TypeScript (strict) · Tailwind CSS 4 ·
Tesseract.js · Vitest · ESLint · Prettier · GitHub Actions

## Licence

[MIT](LICENSE) © Mohammed Nasir Bala

RxVerify is an independent project and is not affiliated with or endorsed by NAFDAC.
