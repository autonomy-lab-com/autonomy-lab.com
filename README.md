# autonomy-lab.com

Website for Autonomy Lab: controls training and career help for technicians.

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
| `intro-session` | /training, /es/formacion | Sign-ups for the free sessions |
| `candidate` | /career-help, /es/carrera | Technicians asking for career help (resume review) |
| `contact` | /contact, /es/contacto | General messages |
| `bloom-and-bite-delete` | /bloom-and-bite/delete-account | Players asking to delete their game account (the game has its own button; answer within 7 days) |
| `self-check` | /self-check, /es/autoevaluacion | Self-check score, sent only if the person chooses to |

`intro-session` and `self-check` have an optional `career-help` checkbox (value `yes`; named `job-contact` before Dec 4 2026).
Only people who ticked it, or who sent the `candidate` form, get career-help follow-up. The site doesn't advertise to employers
for now (the `employer` form and /hire were retired Dec 2026). Never share anyone's details with an employer without asking them first.

Candidate data is personal data: keep it in Netlify/email or the private tracker sheet, never in this repo.

## Self-check quiz
- Pages: `/self-check` and `/es/autoevaluacion`. Engine: `site/assets/self-check.js` (the format is documented at the top of that file).
- Questions: `site/assets/self-check-questions.json`, English and Spanish side by side. Each attempt draws `perTopic` random questions from every topic, so adding questions to the file is enough; no code change needed.
- Scored in the browser. Answers never leave the page; the score is sent through the `self-check` form only if the person submits it.
- It is a self-check, not an evaluation: the answers are readable in the JSON file. Evaluation tests need server-side scoring and are a separate, later piece.
- Local preview: `python3 -m http.server --directory site 8000`, then open `http://localhost:8000/self-check.html`.

## Pages other systems depend on — do not move or rename
- `/privacy/space-weather-tracker` and `/privacy/usb-terminal`: linked from Google Play (App content > Privacy policy) and from inside both Android apps.
- `/es/privacy/usb-terminal`: the Spanish twin of `/privacy/usb-terminal` (same content; change both together). Linked from
  the English page and from `/es/usb-terminal/hardware`; Google Play and the app link the English one.
- `/usb-terminal/hardware` and `/es/usb-terminal/hardware`: opened directly by the USB Terminal++ app (2.5 and later,
  "Which adapter do I need?" and "Hardware that works"). Their measured numbers are the 2.5 build's (Dec 17 and 18, 2026);
  USB serial is still "not measured yet" there until the hardware test.
- `/privacy/cnc` (CNC Control) and `/privacy/soundbench` (SoundBench): added Dec 18 2026 for their Play listings and in-app links. English only for now. SoundBench's page has no ads or payments section: add one before either ships.
- `/privacy/bloom-and-bite`, `/terms/bloom-and-bite` and `/bloom-and-bite/delete-account`: linked from Google Play and from the game Bloom & Bite. Each page is in English and Spanish (`#es`).
- `/privacy/website`: linked from every form.
- `/.well-known/assetlinks.json` and `/c/*`: Bloom & Bite's challenge links. The file lists the signing keys Android accepts. The first three are
  Google's signing keys for the game (Play Console > Protected with Play > App signing > Copy all certificate fingerprints, added Dec 30 2026;
  all three are needed, for newer and older phones). The last one, `C5:0F:...`, is the DEBUG key of George's Mac: take it out once everyone
  tests through Google Play.

## Accounts
Domain at Squarespace (auto-renew, locked), DNS at Squarespace, hosting on Netlify (team `labautonomy`), code in the GitHub organization `autonomy-lab-com`.
The full map (logins, renewals, owners) is kept outside this repo in `ACCOUNTS.md` on George's Mac.
