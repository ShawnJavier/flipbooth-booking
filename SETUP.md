# FlipBooth booking form: setup

## 1. Backend (Google Sheets + Apps Script)
Emails are sent by the Google account that deploys the script. Use info@flipbooth.com.au if it is a Google account. Otherwise use your business Gmail; replies still go to info@.

1. Open the spreadsheet linked to your current Google Form (or make a new one).
2. Extensions > Apps Script. Add a new script file, paste in Code.gs, and save. If the project already has code with `doPost`, use a new spreadsheet instead.
3. Select `setup`, click Run and approve the permissions. Note that `setup` replaces any existing triggers in this script project.
4. Deploy > New deployment > Web app. Execute as: **Me**. Who has access: **Anyone**.
5. Copy the URL ending in `/exec`.

After editing Code.gs later: Deploy > Manage deployments > Edit > New version (keeps the same URL).

## 2. Front end
1. In script.js, set `ENDPOINT` to the `/exec` URL. It is a public address, not a password.
2. Upload index.html, styles.css and script.js to a `booking` folder on your site: https://flipbooth.com.au/booking/
3. To embed it in another page instead:
   `<iframe src="/booking/" title="FlipBooth booking form" style="width:100%;height:90vh;border:0"></iframe>`

## 3. Test before sharing
- Submit with your own email. Check the new "Website bookings" tab, your inbox and junk, and info@.
- Try an outdoor booking with early setup, and "Other" answers.
- Submit identical answers twice: there should be one row and one pair of emails.
- Test on a phone.

## Good to know
- Unsent emails are retried every 15 minutes. "yes" in the sheet means Google accepted the email, not that it reached the inbox.
- Google limits daily email (about 100 recipients on free accounts, more on Workspace). Each booking uses two.
- The endpoint is public. A hidden spam trap, server-side checks and a per-email limit reduce abuse but cannot stop a determined spammer. Add Cloudflare Turnstile if that happens.
- The sheet holds personal information, so limit who can open it.
- Old Google Form responses stay where they are. Close the old form once the page is live.
- If you change a question, update both script.js and FIELDS in Code.gs. Add new fields at the end of FIELDS and add the matching sheet column.
