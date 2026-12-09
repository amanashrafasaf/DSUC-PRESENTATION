# Beyond Zero

An interactive Data Structures Using C presentation on sparse matrices and array-based representations, prepared for Rajagiri College of Social Sciences.

## Run the presentation

Use Node.js 22 or later.

```sh
npm ci
npm run build
npm start
```

Open `http://localhost:3000`. The production export contains all fonts and application assets. Open it once with the server running to let its service worker cache the presentation for an offline browser reload. The local server itself also runs without internet access after the build.

Use the chapter menu or the arrow keys to navigate. Each chapter shows the explanation alongside its demonstration. Open **C program** in the 1D arrays, 2D arrays, or sparse matrix chapter to run or copy the corresponding lab example. Space steps the current demonstration when focus is on the chapter heading or page. Home and End jump to the opening and final section. The presenter panel has notes, timing, playback speed, and a reduced-animation switch. Keyboard users can select tokens and activate their drop zones with Enter.

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
npm run test:browser
```

The mathematics tests also compile the C examples using `cc`. Browser tests use Chromium at `/usr/bin/chromium` by default. Set `CHROMIUM_PATH` for another Chromium executable and `TEST_URL` to test a different local server.

The opening uses React Bits Click Spark and Magnet. Their license accompanies the source in `app/components/ReactBits.LICENSE.md`.

## Study material and sharing

The study guide is available at `/notes/`. Its website and printable PDF use the same page and example data. After editing the notes, build and serve the site, run `npm run notes:pdf`, then rebuild to include the updated PDF in the export and offline cache. The PDF command uses the same Chromium executable setting as the browser tests.

The share panel defaults to the existing public Vercel address. Set `NEXT_PUBLIC_SITE_URL` before building to use a different public HTTPS address. An empty value disables the public link and QR code. The QR code is generated locally at build time.
