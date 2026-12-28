# Agent application form

The "Join Us" link (`#join`) opens the popup in `snippets/join-form.liquid`. It posts to a Google Apps Script (`Code.gs`), which adds a row to a private Google Sheet and e-mails agentissuesparis@gmail.com with the subject `[AGENT APPLICATION] Name / What they do`. Replying to that e-mail writes to the applicant. Shopify ignores this folder.

## Setup, once, signed in as agentissuesparis@gmail.com

1. Create a sheet at https://sheets.new and name it "Agent Applications".
2. Extensions → Apps Script. Replace everything in the editor with `Code.gs`, save.
3. Pick `setup` in the function list → Run, and allow access. The script can only reach this one spreadsheet and send mail. Google warns that the app is not verified because it is your own: Advanced → Go to project.
4. Deploy → New deployment → Web app. Execute as: **Me**. Who has access: **Anyone**. Deploy and copy the URL ending in `/exec`.
5. Shopify theme editor → Theme settings → Agent application → paste the URL, save. Do it in the test theme first.
6. Gmail: search `subject:"agent application"` → Create filter → Apply the label "Agent applications", Never send to Spam.

After changing the script: Deploy → Manage deployments → Edit → New version. The URL stays the same.

Gmail allows about 100 script e-mails a day. Past that, applications still land in the sheet.

## Privacy policy

Settings → Policies → Privacy policy has to mention the applications. In "Why we use your data": "Agent applications (name, email, what you do, link to your work, message): our legitimate interest in finding contributors. We store them with Google (Gmail and Google Sheets)." In "How long we keep it": "Agent applications: 2 years after our last exchange." Delete older rows and e-mails accordingly.
