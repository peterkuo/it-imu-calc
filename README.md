# IT IMU Property Tax Calc (`it-imu-calc`)

**Live App**: https://peterkuo.github.io/it-imu-calc/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable Italian IMU (*Imposta Municipale Propria*) property tax calculator for Italy (`IT` region only). Computes annual IMU using the statutory Italian formula (**Rendita Catastale × 1.05 × cadastral multiplier × municipal aliquota**) and splits **Acconto (16 June)** and **Saldo (16 December)** with F24 whole-Euro rounding.

> **Disclaimer**: For local estimation reference only (Italy 2025–2026 Legge di Bilancio / L. 160/2019 formula) — not official tax, legal, or accounting advice. Always confirm your municipality's latest *delibera* on the MEF / Dipartimento delle Finanze portal before paying.

## Features

- **Statutory Cadastral Multipliers**: Presets for `A/2–A/7 & C/2, C/6, C/7` (`×160`), `C/1` retail shops (`×55`), `A/10 & D/5` offices (`×80`), `A/1, A/8, A/9` luxury primary homes (`×160` with €200 statutory *detrazione*), `B & C/3–C/5` (`×140`), and `D` industrial (`×65`).
- **Acconto & Saldo Split**: Automatically computes F24 Euro-rounded annual IMU, June Acconto, December Saldo, and F24 *codice tributo* (`3918`, `3912`, `3925 / 3930`). Optional prior-year Acconto rate toggle is available in **Help (`?`)**.
- **Pro-rata & Statutory Reductions**: Supports ownership percentage (`1–100%`), months possessed (`1–12`), `−50%` base reduction (*inagibile / storico / comodato d'uso*), and `−25%` tax reduction (*canone concordato*, 75% payable).
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero external CDN dependencies.
- **Languages**: Supports Italian (`it`) and English (`en`) UI per `(A)`-class region-specific rules (`IT`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/it-imu-calc/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
