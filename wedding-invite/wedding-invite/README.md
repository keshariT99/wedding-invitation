# Thilini & Nadun — Digital Wedding Invitation

A single-page, mobile-first digital wedding invitation: splash screen → wax-seal envelope
opening → arch reveal → save-the-date → countdown → couple → ceremony details → gallery →
RSVP → contact. Teal & gold theme with floating petal animation throughout.

## 1. Customize your details

Open **`index.html`** and replace:
- Names (`Thilini`, `Nadun`) everywhere
- Date, time, venue text in the hero, details, and RSVP date card
- Phone number / WhatsApp / email links in the contact section

Open **`script.js`** and set:
```js
const CONFIG = {
  WEDDING_DATE: "2026-08-20T09:51:00", // used by the countdown
  RSVP_ENDPOINT: "",                   // see step 2 below
};
```

### Add your own photos
The hero arch, couple photo, and gallery are currently soft color-gradient placeholders
(`.arch-photo`, `.couple-photo`, `.ph1`–`.ph6` in `style.css`) so the file works instantly
with no images. To use real photos, drop them in `assets/` and replace, e.g.:

```css
.ph1{ background: url('assets/photo1.jpg') center/cover; }
```

## 2. RSVP → Google Sheet (no coder needed, ~5 minutes)

RSVP answers are **not shown anywhere on the invitation** — they're only sent quietly to a
spreadsheet you control. The easiest free way is a Google Apps Script "Web App" in front of
a Google Sheet:

1. Create a new Google Sheet. Add a header row: `attendance | partySize | guestName | guestCount | foodPref | submittedAt`
2. In the Sheet, go to **Extensions → Apps Script**.
3. Delete the default code and paste:

```js
function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    data.attendance,
    data.partySize,
    data.guestName,
    data.guestCount,
    data.foodPref,
    data.submittedAt,
  ]);
  return ContentService.createTextOutput(JSON.stringify({ status: "ok" }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

4. Click **Deploy → New deployment → Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the deployment URL (ends in `/exec`) and paste it into `CONFIG.RSVP_ENDPOINT` in `script.js`.
6. Redeploy your site (see below). Every RSVP submitted on the invitation will now silently
   append a new row to your Sheet.

> Alternative: any webhook service works the same way (Formspree, Sheet.best, Airtable
> webhook, a small Vercel serverless function, etc.) — just point `RSVP_ENDPOINT` at it.

## 3. Deploy to Vercel

**Option A — Vercel dashboard (no terminal):**
1. Push this folder to a GitHub repo (or drag-and-drop the folder into vercel.com/new).
2. Import the repo in Vercel → Framework preset: **Other** → Deploy.
   No build command needed, it's a static site.

**Option B — Vercel CLI:**
```bash
npm i -g vercel
cd wedding-invite
vercel
```

The site is plain HTML/CSS/JS, so it also works by simply opening `index.html` locally,
or hosting on Netlify/GitHub Pages if you prefer.

## 4. Structure

```
wedding-invite/
├── index.html      ← all sections/markup
├── style.css       ← teal & gold theme, animations, responsive layout
├── script.js       ← petals, envelope flow, countdown, RSVP submit
├── vercel.json     ← static hosting config
└── assets/         ← put your own photos here
```

Fully responsive — designed mobile-first, scales up cleanly for tablet/desktop.
Respects `prefers-reduced-motion` for guests sensitive to animation.
