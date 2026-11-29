# autonomy-lab.com

Website for Autonomy Lab: controls training, technician placement and engineering.

## How it works
- Plain HTML and one stylesheet (`site/assets/site.css`). No build step.
- Netlify publishes only the `site/` folder (see `netlify.toml`). Files outside it, like this README, are never on the website.
- Push to `main` = goes live in under a minute. Pull requests get a Netlify preview link to check first.
- English pages live in `site/`, Spanish pages in `site/es/`. Each page links to its other-language version.

## Forms (Netlify Forms)
Every form has `data-netlify="true"`, a `name`, a hidden `form-name` field and a honeypot (`bot-field`).
Submissions appear in Netlify > Forms and are emailed to lab.autonomy@gmail.com.

| Form name | Page(s) | Purpose |
|---|---|---|
| `intro-session` | /training, /es/formacion | Sign-ups for the free intro session |
| `employer` | /hire, /es/contratar | Employers describing a role |
| `candidate` | /hire, /es/contratar | Technicians looking for work |
| `contact` | /contact, /es/contacto | General messages |

Candidate and employer data is personal data: keep it in Netlify/email or a proper tool, never in this repo.

## Pages other systems depend on — do not move or rename
- `/privacy/space-weather-tracker` and `/privacy/usb-terminal`: linked from Google Play (App content > Privacy policy) and from inside both Android apps.
- `/privacy/website`: linked from every form.

## Accounts
Domain at Squarespace (auto-renew, locked), DNS at Squarespace, hosting on Netlify (team `labautonomy`), code in the GitHub organization `autonomy-lab-com`.
The full map (logins, renewals, owners) is kept outside this repo in `ACCOUNTS.md` on George's Mac.
