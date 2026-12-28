[CODEX-HANDOFF.md](https://github.com/user-attachments/files/31622588/CODEX-HANDOFF.md)
# BEST GYM — CODEX TECHNICAL HANDOFF

## Forms active in production — 28 December 2026

Cloud Build `81bf7aac-ffdb-4c02-9878-4e64d0184145` succeeded after the compute account received Storage Object Viewer, Artifact Registry Writer and Logs Writer. The Gen 2 function `bestgymLeads` is ACTIVE on Node 22 in europe-west1, revision `bestgymleads-00001-yeh`. Public invocation was granted only on the website Cloud Run service after a direct 403. Secret Accessor is bound on RESEND_API_KEY version 1's parent secret. No secret payload was inspected. Review Artifact Registry retention separately. The CLI warned about missing cleanup policy after successful deployment.

Hosting site `bestgym` version `86dafecaa92d1901` reused the 235 paths from `e831274dfd488d85` and changed only /api/leads. The 233 static hashes match the previous upload cache. Two paths are Firebase-managed init files. Keep the November campaign paused. See [production checks](FORMS.md). The earlier blockers below are historical.

Rúben prefers Firebase App Hosting for a future update. Evaluate it separately before any migration. The current site remains on Firebase Hosting and Functions.

## Forms deployment attempt — 23 December 2026

The user created `RESEND_API_KEY` manually in Secret Manager; version 1 is ENABLED. IAM confirms Cloud Functions Admin, Service Usage Admin, Secret Manager Admin, Service Account User and Service Account Viewer for `brunodias746@gmail.com`. Firebase CLI granted the default runtime service account Secret Accessor on that secret alone. A deploy of `bestgym-web:bestgymLeads` in `europe-west1` failed: Cloud Build `e00bc5b4-7f3b-4215-9ea2-580b505304a9` could not fetch its source zip; Firebase reports missing permission on build service account `954318040221-compute@developer.gserviceaccount.com`. Cloud Build Console also says this service account lacks `roles/logging.logWriter`. That logging finding is distinct from the source-fetch failure; the exact source permission has not yet been verified. The function exists in FAILED state; no Hosting release/rewrite was changed and no test emails were sent. `functions/.env.bestgym-pt` is an ignored local nonsecret sender config created for the attempt. The deploy enabled Eventarc and granted secret-level access. Do not reroute `/api/leads` until the function is healthy and verified.

## Firebase access revalidation — 22 December 2026

The browser session and a fresh authenticated API audit now confirm `brunodias746@gmail.com` has `roles/cloudfunctions.admin`, `roles/serviceusage.serviceUsageAdmin` and `roles/firebasehosting.admin` on `bestgym-pt`. The old Functions-list and Service-Usage-enable HTTP 403 errors are resolved. Cloud Functions was already enabled; Cloud Build, Artifact Registry, Cloud Run and Secret Manager were successfully enabled during this task. Functions list returns HTTP 200 with no functions; `bestgymLeads` returns HTTP 404, not permission denied.

An actual deployment of only codebase `bestgym-web` failed before function creation: HTTP 403 `secretmanager.secrets.get` on `RESEND_API_KEY`. Secret metadata/version listing and service-account listing are also denied; the intended default Gen 2 runtime account's `testIamPermissions` does not grant `iam.serviceAccounts.actAs`. No secret value was retrieved or changed. No Function or Hosting release was published. The live Hosting version remains `e831274dfd488d85`; official/Firebase forms still report `transport_pending`, including Careers. All 17 Node.js 22 backend tests pass, but no real application/email was sent. See [the current access report](FIREBASE-ACCESS-2026-12-22.md) for evidence, exact blockers and scoped access requirements. Preserve the paused campaign and current frontend while completing backend activation.

## Careers access revalidation — 9 December 2026

Fresh authenticated checks confirmed account `brunodias746@gmail.com`, project `bestgym-pt` / `954318040221`, and already-active `bestgym.pt` / `www.bestgym.pt` custom domains on Hosting site `bestgym`. Both official and Firebase `/api/leads` still return the static `transport_pending` response. Functions list/get and enabling Cloud Build, Artifact Registry, Cloud Run and Secret Manager still fail with HTTP 403; see the exact actions/resources in `FORMS.md`. IAM policy and service-account listing are also denied. Do not assume a grant has propagated or claim deployment succeeded.

The Functions adapter now prepares same-origin requests from the verified official hosts as well as Firebase, without DNS changes. Node.js 22 tests cover the origin policy and the full encoded JSON size of a 5 MiB CV. The backend is **not deployed or operational**. No frontend, Hosting, secret or unrelated infrastructure was published by this revalidation. Once effective permissions are corrected, inspect the actual existing function/service and secrets before reconciling and deploying only the website handler; retain the inactive November campaign and latest live frontend.

## Campaign pause — 25 November 2026

The November promotion is temporarily inactive: `campaign.active: false` in `site-config.js`. All original copy, artwork, popup and DC templates remain. Normal static builds omit marked promotional placements and campaign links from PT/EN output, generate noindex redirect stubs for direct campaign HTML aliases, exclude the two promotional URLs from the sitemap, and derive temporary HTTP 302 redirects `/campanha` → `/` and `/en/campaign` → `/en/` in Hosting/Vercel route configuration. There are 44 active localized pages plus two redirect documents. The São João institutional announcement and normal registration CTAs stay visible.

To reactivate, set `campaign.active: true`, run the normal static build, then publish only Hosting `bestgym` on the migration branch. The build restores the preserved campaign templates/links/sitemap and removes its temporary redirects. Campaign asset URLs have stable active/paused versions; the popup also respects the flag when forced with `?popup=1`. Preserve the current live `/api/leads` rewrite and all backend settings during publication. This task does not deploy Functions or Vercel and does not merge `main`.

## Migration branch update — 16 November 2026

The explicit latest user request overrides the historical BLESS footer instruction below: the footer credit is removed on `codex/firebase-bestgym-migration`. The approved horizontal header logo, square favicon, November campaign and tablet/Valongo corrections remain. Careers adds `/trabalhe-connosco` and `/en/work-with-us` (46 generated pages), between About and Contacts in navigation. Full labels use the drawer below 1680px rather than wrapping or reducing their font. The exact “FEITO PARA CRESCER” section was found on `/sobre`, not `/franchising`; its adjacent image now uses the existing approved Famalicão overview photograph.

See `FORMS.md` for the careers CV attachment, private RH routing, applicant confirmation and production deployment limitation. Current live Vercel forms are ready; Firebase `/api/leads` still reports unavailable. The Firebase account currently cannot list/get Functions. Do not guess an existing deployed function or restore an archived unavailable route over a later working one. Publish only Hosting `bestgym`, preserving its latest live API rewrite, until authorized Function access is available. Never merge this task into `main` or deploy the kiosk.

## 1. Purpose

This document gives Codex enough context to maintain the BEST GYM production website without depending on old chat history.

Always read `../AGENTS.md` first.

## 2. Project summary

BEST GYM is a Portuguese 24-hour gym network whose digital direction is being developed by BLESS.

The website must feel like a modern sports/performance brand, not a generic local gym.

Core positioning includes:

- `NÃO VENDEMOS MUSCULAÇÃO. VENDEMOS PERFORMANCE.`
- `PERFORMANCE TODOS OS DIAS.`
- `A TUA EVOLUÇÃO NÃO TEM HORÁRIO.`
- `BUILT BY BEST.`

Public language is pt-PT.

## 3. Production stack

The current site is a static custom design exported around DC components.

Do not assume React.

Pages are mostly `*.dc.html`.

Shared/global behavior is spread across:
- DC imported Header/Footer;
- theme files;
- presentation-fix scripts;
- scroll/motion scripts;
- Vercel rewrites.

The goal is stability and visual quality, not framework modernization.

## 4. Important production identifiers

GitHub:
`brunodias746-hash/site-best-gym-portugal`

Vercel production:
`https://site-best-gym-portugal.vercel.app/`

Vercel:
- project `site-best-gym-portugal`
- project id `prj_5plDshA3WjpUpXnCUyeIVlj4H4Lc`
- team id `team_VLjoryyuzP0osqfKj4l8LDOC`

Branch:
`main`

## 5. Important current files

### Core
- `index.dc.html`
- `Header.dc.html`
- `Footer.dc.html`
- `theme.js`
- `theme.css`
- `presentation-fixes-v1.js`
- `vercel.json`

### Motion / interaction
- `scroll-experience-v3.js`
- `gallery-stacked-v1.css`
- `gallery-stacked-v1.js`
- `marquee-motion-v1.css`
- `marquee-motion-v2.js`

### Campaign
- `campanha.dc.html`
- `campaign-popup-v2.js`
- `campanha-ferias-off-gym-on-2026.png`

### Main pages
- `built-by-best.dc.html`
- `contactos.dc.html`
- `conteudos.dc.html`
- `sobre.dc.html`
- `unidades.dc.html`
- `unidade-valongo.dc.html`
- `unidade-famalicao.dc.html`
- `franchising.dc.html`
- `faq.dc.html`

## 6. Current routing model

Current public paths include:

- `/`
- `/unidades`
- `/unidade-valongo`
- `/unidade-famalicao`
- `/built-by-best`
- `/franchising`
- `/produtos`
- `/conteudos`
- `/conteudo-detalhe`
- `/sobre`
- `/contactos`
- `/inscricao`
- `/campanha`
- `/faq`
- `/em-breve`
- `/privacidade`
- `/termos`
- `/cookies`

Do not blindly replace these with older master-document routes such as `/unidades/valongo` without an approved routing migration.

## 7. Hero history

The home Hero has three primary messages:

1. `NÃO VENDEMOS MUSCULAÇÃO. VENDEMOS PERFORMANCE.`
2. `A TUA EVOLUÇÃO NÃO TEM HORÁRIO.`
3. `BUILT BY BEST`

A historic bug allowed the previous slide to remain visible during state changes, creating overlapping headlines.

Current intended render logic:
- active slide visible;
- inactive slides hidden and non-interactive.

Any new transition must preserve that rule.

## 8. Popup history

The campaign popup originally lived inside the dynamic Home/DC tree.

It used a body scroll lock and could disappear on a Hero re-render while leaving scrolling disabled.

This created the critical symptom:
`site opens, Hero works, page does not scroll down`.

Current design:
`campaign-popup-v2.js`

The popup is appended independently to `document.body`.

It deliberately does NOT use a persistent page scroll lock.

Do not undo this architecture.

## 9. Training carousel history

The areas-of-training component was adapted to a stacked/continuous carousel.

An early implementation broke the DC card structure by reparenting cards.

Later it was corrected by preserving the original rail.

A second bug made arrow controls conflict with pointer drag.

The approved behavior:
- continuous motion;
- buttons work;
- drag works;
- pointer capture ignores actionable elements.

Preserve this.

## 10. Marquee history

The red performance marquee became static under responsive CSS.

A CSS-only hotfix did not solve it reliably.

The JS V2 continuous implementation worked and was approved.

Treat the current JS marquee as deliberate.

## 11. Current network facts

Open:
- 01 · Vila Nova de Famalicão
- 02 · Valongo

Coming soon:
- 03 · São João da Madeira

Unit order is creation order, not alphabetical order. Client-confirmed on 3 November 2026: Famalicão first, Valongo second. VIP mobile label: `Telemóvel`. VIP recipient: `Saojoaodamadeira@bestgym.pt`; PT applications: `partners@bestgym.pt`. São João's confirmed address is Rua Oliveira Júnior, n.º 630, 3700-008 São João da Madeira, Portugal. Its official telephone and social profiles remain pending. See `FORMS.md` and `UNIT-MEDIA.md` for the current transport and photo provenance.

Correct communication:
- 2 open;
- third on the way;
- network count = 3.

## 12. Current brand/client corrections

### Institutional grammar
Always:
- o BEST GYM
- do BEST GYM
- no BEST GYM

Never:
- a BEST GYM
- da BEST GYM
- na BEST GYM

### Burn Zone
Retired.

Use:
`Treino Funcional`

### Photography
Client does not want old former-instructor/staff class photos.

Do not use old group-class photos as visual priority.

Use performance/strength/current-promoter imagery.

### Owl
BEST GYM institutional mascot.

Not the core mascot/identity for Built By Best.

### Built By Best
Project for athletes who want to develop and represent BEST GYM. The project page explains the concept and links to the native application route. Applications are reviewed by the team.

Use strength/performance visuals.

## 13. Current campaign

Name:
`NOVEMBRO É O MÊS DE COMEÇAR.`

Offer:
`14,90€ por mês durante 4 meses + inscrição grátis`

Terms:
`Consulta todas as condições na receção do BEST GYM.`

Campaign configuration is in `site-config.js`. `artwork` and `mobileArtwork` accept the feed and Stories WebP paths. When artwork is unavailable, the campaign uses its HTML copy and hides the image panels.

Current placements:
- campaign popup;
- Home campaign section;
- `/campanha`.

Historic/obsolete copy that should not return:
- `3 meses de oferta + inscrição grátis`
- `Olá verão, olá descontos`
- `FÉRIAS OFF. GYM ON.`

## 14. Franchising

Client requested a Franchising separator/page.

Current route:
`/franchising`

Old route:
`/registration`

Expected redirect:
`/registration` → `/franchising`

Email:
`franchising@bestgym.pt`

The current form includes business-interest fields such as:
- name;
- email;
- phone;
- NIF;
- available capital;
- intended location;
- project type;
- message/privacy.

Do not invent investment thresholds or financial promises.

## 15. Contact forms

Intended destinations:
- Valongo → `valongo@bestgym.pt`
- Famalicão → `famalicao@bestgym.pt`
- Franchising → `franchising@bestgym.pt`

Current static implementation can use mailto.

If migrating to direct submission:
- do not silently route personal data through an arbitrary third party;
- implement privacy-conscious handling.

## 16. Social links

Valongo:
`https://www.instagram.com/bestgymvalongo/`

Famalicão:
`https://www.instagram.com/bestgymfamalicao/`

BLESS:
`https://www.instagram.com/bless.pt/`

BLESS design/development footer credit is currently intentional.

## 17. Domain situation

The client owns `bestgym.pt`.

The legacy site/hosting has been associated with Wix.

The new site is on Vercel.

The fact that AI assisted development has no bearing on hosting compatibility; the production output is normal web code/assets.

If asked about Wix:
- migrating the existing code into Wix is not automatic;
- a fully Wix-editable version would be a rebuild/adaptation;
- keeping Vercel and pointing the domain is technically simpler.

Do not perform a DNS cutover without explicit approval.

## 18. Visual system

Primary direction:
dark-first.

Desired:
- deep black;
- off-black;
- charcoal;
- graphite;
- white typography;
- official red;
- large real photography;
- editorial spacing;
- premium athletic mood.

Concept:
`DARK, NOT HEAVY`

Avoid:
- too much glow;
- too much glass;
- too much grunge;
- fake 3D AI aesthetic;
- overly aggressive bodybuilding-only tone.

## 19. Website objective

The site should:

1. convert to registrations;
2. present current campaigns;
3. present units;
4. reinforce 24H model;
5. show training structure;
6. position Built By Best;
7. show products;
8. build trust;
9. work perfectly on mobile;
10. scale to new units;
11. allow monthly campaign updates;
12. use premium motion without sacrificing performance.

## 20. Ongoing maintenance model

Bruno creates the BEST GYM monthly campaign materials.

Therefore site campaign maintenance should be easy for Codex:
- swap campaign asset/copy;
- update popup;
- update Home campaign block;
- update `/campanha`;
- verify CTA;
- keep campaign content consistent.

Do not require a redesign every month.

## 21. Before touching production

Read latest `main`.

Then review:
- affected HTML;
- `presentation-fixes-v1.js` because it can mutate content after render;
- `theme.js`;
- `vercel.json`;
- motion scripts relevant to the section.

A visible bug can originate from a global mutation script rather than the page HTML.

## 22. After every production deployment

Verify production, not only source.

Suggested smoke test:

1. Home loads.
2. Hero advances.
3. Scroll works.
4. Popup opens and closes.
5. Scroll still works after popup close.
6. Red marquee moves continuously.
7. Training carousel arrows and drag work.
8. Campaign shows current copy.
9. `/campanha` loads.
10. `/franchising` loads.
11. Contact routes render.
12. Mobile has no horizontal break/cut headline.
13. BLESS footer remains.
14. Vercel deployment is READY.

## 23. Codex behavior

Do not respond to a clear Bruno request with a long tutorial if you can perform the work.

Preferred pattern:

`I found the cause → changed X/Y → tested A/B/C → production is ready.`

If something is blocked by permissions, say exactly what is blocked and give Bruno the minimum manual action required.
