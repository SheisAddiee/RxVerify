# RxVerify

Check whether a medicine is registered with NAFDAC by reading the registration number off its pack.

RxVerify is a web app built with Expo and React Native Web. You photograph a medicine pack (or type
the number), the app finds the NAFDAC Registration Number (NRN) on it, and then sends you to the
official [NAFDAC Greenbook](https://greenbook.nafdac.gov.ng/) to look it up. You record what the
Greenbook showed, and the app keeps a history of your checks on your device.

## What it can and can't tell you

- **A listed number means NAFDAC registered a product with that number.** It does not prove the pack
  in your hand is genuine. NAFDAC has issued alerts about falsified medicines printed with real
  registration numbers, so the app also tells users to check the details, packaging and seller.
- **RxVerify does not decide whether a medicine is registered.** NAFDAC doesn't publish a public
  Greenbook API, so the app doesn't invent an answer. The Greenbook makes the decision, and the user
  reports what it showed.
- **This is not medical advice.** The app gives no dosing or treatment information.

## Features

- Take or upload a photo of the pack. Text is read **in the browser** with
  [Tesseract.js](https://github.com/naptha/tesseract.js), and the photo is never uploaded.
- Finds NRNs in OCR text, including common misreads (`O4-O758` → `04-0758`), and skips expiry
  dates and batch numbers.
- Type the number instead if there's no camera or the photo is poor.
- One tap copies the number and opens the Greenbook.
- Check history stored on the device, with a confirmation before it's cleared.
- If a product isn't listed, the app gives a "don't take it yet" warning and NAFDAC's complaints line.

## Getting started

Requirements: Node.js 22 (see `.nvmrc`).

```bash
npm install
npm start          # opens the web app at http://localhost:8081
```

The first scan downloads the OCR engine and English language data (about 10 MB) from a CDN. After
that the browser caches them.

> Taking photos needs a secure context. That means `localhost` while developing, and HTTPS once
> deployed. On a phone, "Take a photo" opens the camera. On a desktop it opens a file picker.

## Scripts

| Command             | What it does                                      |
| ------------------- | ------------------------------------------------- |
| `npm start`         | Run the dev server for the web                    |
| `npm run build`     | Export a static production build to `dist/`       |
| `npm test`          | Run the unit tests (Jest)                         |
| `npm run typecheck` | Type-check with TypeScript                        |
| `npm run lint`      | Lint with ESLint (Expo config)                    |
| `npm run format`    | Format with Prettier                              |
| `npm run check`     | Typecheck, lint, format check and tests in one go |

## Deploying

`npm run build` produces a single-page app in `dist/`. Any static host works, for example Netlify,
Vercel or Cloudflare Pages. Set the host to serve `index.html` for unknown paths (SPA fallback) so
links like `/history` load directly.

## Project structure

```
app/                 Screens (Expo Router, file-based routes)
  (tabs)/index.tsx   Home
  (tabs)/history.tsx Saved checks
  check.tsx          Photo + number entry
  result.tsx         Greenbook hand-off and outcome
components/ui.tsx    Shared UI: Screen, Card, Button, Callout
constants/           Theme colours and official NAFDAC links
lib/nrn.ts           Finding and normalising NAFDAC numbers
lib/ocr.ts           In-browser OCR with Tesseract.js
lib/storage.ts       Check history (AsyncStorage → localStorage on web)
lib/__tests__/       Unit tests
```

## How number detection works

NRNs look like `04-0758`, `A4-1234`, `A11-0459` or `A11-101363`: a prefix (two digits, or a
letter and one or two digits), a hyphen, then four to six digits. `lib/nrn.ts`:

1. Scans the OCR text for anything with that shape.
2. Skips matches that follow `EXP`, `MFG`, `BATCH`, `LOT` and similar labels.
3. Puts matches that follow `NAFDAC`, `NRN` or `REG` first.
4. Corrects letters OCR often mistakes for digits (`O`→`0`, `I`/`l`→`1`, `S`→`5`).

The user always confirms the number before it's used.

## Tech stack

Expo SDK 54 · React Native Web · Expo Router · TypeScript (strict) · Tesseract.js · AsyncStorage ·
Jest · ESLint · Prettier · GitHub Actions

## Licence

[MIT](LICENSE) © Mohammed Nasir Bala

RxVerify is an independent project and is not affiliated with or endorsed by NAFDAC.
