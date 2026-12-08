# Booking form → Google Sheet

1. Create a Google Sheet. Row 1 headers:
   `Submitted at | Name | Phone | Email | Treatment | Preferred date | Message | Page | UTM`
2. Extensions → Apps Script. Paste:

```js
const SECRET = "same value as GOOGLE_SHEET_WEBHOOK_SECRET";

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return ContentService.createTextOutput("forbidden");
  SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow([
    d.submittedAt, d.name, "'" + d.phone, d.email, d.service, d.preferredDate, d.message, d.page, d.utm,
  ]);
  return ContentService.createTextOutput("ok");
}
```

3. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
4. Copy the web app URL into Vercel as `GOOGLE_SHEET_WEBHOOK_URL`, and the secret as
   `GOOGLE_SHEET_WEBHOOK_SECRET`.
