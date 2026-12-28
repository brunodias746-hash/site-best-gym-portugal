# BEST GYM — native forms and transport

## Production validation — 28 December 2026

Both bestgym.pt and bestgym.web.app returned ready for all six types. Nine distinct browser submissions using synthetic data (TESTE TECNICO IGNORAR BG2812-1 through BG2812-9) each returned HTTP 200 with a provider ID and displayed success. All were submitted on bestgym.pt except the Valongo contact check on bestgym.web.app. Sender was formularios@forms.bestgym.pt.

| Test | Route or destination | Resend result |
| --- | --- | --- |
| 1 | São João VIP | delivered |
| 2 | Famalicão RH | delivered with PDF |
| 3 | Valongo RH | delivered with DOCX |
| 4 | São João RH | delivered with PDF |
| 5, 6 | Famalicão and Valongo contacts | delivered to both |
| 7 | Personal Trainers | delivered |
| 8 | Built By Best | delivered |
| 9 | Franchising | delivered |

Resend attachment metadata confirmed one CV per RH message. Three attachment-free confirmations were accepted and marked delivered at Resend test addresses (delivered+...@resend.dev). Those events simulate applicant delivery. No personal applicant inbox was used. Delivery to BEST GYM mail servers does not establish inbox placement, reading or opening a CV. All 54 local tests passed with demo-bestgym emulators, including temporary campaign redirects.

## Historical Firebase activation status — 22 December 2026

Fresh browser IAM inspection and authenticated API calls confirm that Cloud Functions Admin and Service Usage Admin are now granted. All five required APIs are enabled and Functions listing succeeds. `bestgymLeads` has not been created (HTTP 404). A real deployment attempt of only codebase `bestgym-web` stopped with HTTP 403 `secretmanager.secrets.get` on `RESEND_API_KEY`. Secret metadata/version listing and service-account listing remain denied; `iam.serviceAccounts.actAs` is not granted in the test on the planned default Gen 2 runtime account. Secret existence/value and production email configuration remain unverified.

No Function, secret, Hosting release, frontend or DNS change was published. Careers, VIP, Contact, Franchising, Personal Trainers and Built By Best still return `ready:false`, `transport_pending` on both official and Firebase hosts. The published Careers interface correctly warns that details were not sent. All 17 backend tests pass locally, including genuine PDF/DOCX validation, the 5 MiB CV boundary, three RH recipients, candidate confirmation, idempotency and existing forms. These are intercepted-provider tests, not real delivery evidence. No real email was sent. See [the access report](FIREBASE-ACCESS-2026-12-22.md); the older permission tables below are historical.

The frontend remains static/DC. `best-forms.js` renders a native custom element inside an open shadow root so that DC rerenders and translation observers cannot replace entered data. All styles inherit the main theme. It handles validation, steps, review, consent, error/loading states and first-invalid-field focus.

## One public configuration

`lead-config.js` contains schemas, localized labels, success copy, endpoint and confirmed recipients. It is also imported by the server. Never put credentials here.

| Type | Destination |
| --- | --- |
| `builtByBest` | `builtByBestRecipient`: `rhvalongo@bestgym.pt` |
| `personalTrainer` | `personalTrainerRecipient`: `partners@bestgym.pt` |
| `saoJoaoVip` | `saoJoaoRecipient`: `Saojoaodamadeira@bestgym.pt` |
| `franchising` | `franchisingRecipient`: `franchising@bestgym.pt` |
| `contact` | Famalicão / Valongo from the allowlisted `contactRecipients` map |
| `careers` | Private server-side map: `famalicao` → `rhfamalicao@bestgym.pt`; `valongo` → `rhvalongo@bestgym.pt`; `sao-joao-da-madeira` → `rhsaojoaodamadeira@bestgym.pt` |

VIP and PT destinations were confirmed by the client on 3 November 2026. The VIP field is labelled “Telemóvel” / “Mobile phone”. The VIP email is not an approved general unit contact. The caller cannot choose an arbitrary recipient.

## Portable server adapter

`lib/lead-handler.cjs` validates the schema and consent server-side. `api/leads.js` handles the HTTP contract for Vercel and is also packaged with the Firebase HTTPS adapter. The browser calls `/api/leads` on either host. See [Firebase migration](FIREBASE-MIGRATION.md) for the target, local testing and deployment prerequisites.

The implemented email adapter uses the Resend HTTPS API. It needs **existing, approved server-side** `RESEND_API_KEY` and `FORM_EMAIL_FROM` settings. If either setting is missing, the endpoint returns `503` and the interface states that no details were sent. Missing recipients behave the same way.

Only a successful provider response containing a real message ID produces a success screen. This means the provider accepted the email; it is not a claim of inbox delivery. Failures preserve all input. A stable request ID and payload digest prevent duplicate sends on retries. The payload contains the allowlisted form fields, consent, policy path, language and request reference. No personal data or secrets are logged. The provider owns email retention and delivery events.

For known recipients, including VIP and PT, an explicit email-app fallback is offered after a failed online attempt. The user must send that message themselves. Opening a mailto link never displays “candidatura recebida”.

The HTTP adapter limits body size, accepts JSON POSTs, rejects foreign browser origins, checks a honeypot and uses a bounded per-instance rate limiter. This is not a distributed rate-limit service.

## Careers extension — 16 November 2026

The PT `/trabalhe-connosco` and EN `/en/work-with-us` pages use the same `best-lead-form` component and `/api/leads` handler with type `careers`. The public payload contains a unit slug, never a recipient address. Unknown units and injected recipient fields are rejected server-side.

Since 28 December 2026, `role` is required free text (Função pretendida / Desired position), limited to 120 characters. It must contain a letter. Both layers reject angle brackets, controls, formatting characters and line separators. The server normalizes Unicode and whitespace for the plain-text HR email. Cached forms may still send the old `spontaneous` value. Routing depends only on the unit. The careers rate limit counts invalid submissions too, so run negative tests in the emulator before a live submission.

CVs are PDF/DOCX only, up to 5 MiB (5 × 1024 × 1024 bytes), with extension and available MIME checks in the browser and server. The backend also verifies PDF signatures/trailer or DOCX ZIP structure, required XML content, bounded decompression and checksums for the inspected XML. This is format validation, not an antivirus service. Filenames are sanitized. The base64 file is processed only in memory and attached directly to the unit's internal Resend email; no Firebase Storage, public URLs or CV logs are created. The privacy page discloses the recruitment purpose and Resend processing.

Careers requests alone allow an 8 MiB HTTP body for the base64 CV; existing forms retain their 16,000-byte limit. Careers has a separate per-instance limit of three requests per IP per 15 minutes. Each request retains a stable UUID and ISO timestamp across retries. Internal and applicant messages have distinct stable Resend idempotency keys. Success requires both provider message IDs. The applicant confirmation is localized, has no attachment and promises only receipt. No email-app fallback exposes the private recruitment mapping.

Verification: `node --test tests/careers.test.cjs tests/careers-http.test.cjs tests/leads.test.cjs`; `tests/careers-browser.cjs` exercises upload and UI with the real handler and an intercepted email provider. These tests send no real email.

**Deployment finding:** fresh live checks on 16 November found Vercel VIP/contact `ready:true`, but Firebase Hosting still rewrites `/api/leads` to `/api-leads-unavailable.json` (`ready:false`, `transport_pending`). No newer form fix was present in remote branch history. The authenticated Firebase account `brunodias746@gmail.com` received HTTP 403 for `cloudfunctions.functions.list` and `cloudfunctions.functions.get` in `bestgym-pt`. Therefore the exact existing deployed function could not be verified and no Function, API, secret or credential was changed. The careers backend extension is tested source code, not an activated Firebase email service. Static publication must preserve the latest live API rewrite, never replace a working function with an archived fallback. Vercel remains unchanged. A production attachment/confirmation test is pending backend deployment by an authorized account; automated provider acceptance is not proof of real email delivery.

## Production access revalidation — 9 December 2026

Fresh OAuth user-info verification confirmed `brunodias746@gmail.com`. The project is `bestgym-pt` / `954318040221` (BestGYM). Hosting metadata confirms `bestgym.pt` and `www.bestgym.pt` are already active custom domains of site `bestgym`. No domain or DNS configuration was changed. Repository branches and published frontend assets still match the migration state; no newer backend fix was found in remote history.

Both official and Firebase URLs currently return HTTP 200 with `{"ready":false,"ok":false,"code":"transport_pending"}` for Careers, Contact and VIP. The live Hosting rewrite still maps `/api/leads` to `/api-leads-unavailable.json`, not to a deployed HTTPS backend. This is the direct cause of the unavailable form message. The existing Functions/Cloud Run runtime, email credentials and sender parameters cannot be inspected with current permissions; do not infer that a particular Function exists or overwrite any secret. Read-only Resend inspection confirms `forms.bestgym.pt` remains verified with sending enabled in `eu-west-1`; that does not establish Firebase secret configuration or an operational endpoint.

Current authenticated API attempts, independent of the historical report:

| Action / resource | Result |
| --- | --- |
| List `projects/bestgym-pt/locations/-/functions` | HTTP 403: `Permission 'cloudfunctions.functions.list' denied` |
| Get the repository's planned `projects/bestgym-pt/locations/europe-west1/functions/bestgymLeads` resource | HTTP 403: `Permission 'cloudfunctions.functions.get' denied`; deployed existence/configuration remains unverified |
| Enable required APIs on `projects/954318040221` via `services:batchEnable` | HTTP 403: `Permission denied to enable service` for Cloud Build, Artifact Registry, Cloud Run and Secret Manager; requires `serviceusage.services.enable` |
| Read project IAM policy | HTTP 403: `The caller does not have permission`; role assignments could not be listed |
| List service accounts | HTTP 403: `Permission 'iam.serviceAccounts.list' denied` |
| Inspect Cloud Build, Artifact Registry, Cloud Run and Secret Manager | APIs report not used/enabled or disabled; Service Usage listing is also denied |

The immediate confirmed IAM blockers correspond to Cloud Functions Admin (`roles/cloudfunctions.admin`) and Service Usage Admin (`roles/serviceusage.serviceUsageAdmin`) for the above account on **this project**. An administrator can review the binding at `https://console.cloud.google.com/iam-admin/iam?project=bestgym-pt`. Runtime/build service-account impersonation and existing-secret access must also be verified after these blockers are resolved; they could not be inspected now. No API was enabled by the rejected atomic batch request. No Function, Hosting release, credential or secret was created or changed.

Source preparation adds the two verified official hosts to the existing backend origin policy, retaining the Firebase hosts and cross-site checks. Node.js 22 automated tests verify PDF/DOCX, all three RH mappings, consent, size/type/content checks, provider acceptance, separate applicant confirmation and stable retry keys. A CV of 5,242,880 bytes produces approximately 6,990,928 bytes of JSON and passes the actual 8 MiB HTTP parser/validation contract before reaching unavailable transport; one byte above the CV limit is rejected. Gen 2's published 32 MB request limit supports that planned payload size ([Google quotas](https://firebase.google.com/docs/functions/quotas)), but deployed infrastructure remains unverified because access is denied. This is source/test evidence, not a successful production upload or email delivery.

The existing published Careers interface also passed 18 browser flows with intercepted email transport. The official website passed 50 intercepted regression flows across VIP, Contact, Franchising, Personal Trainers and Built By Best, in PT/EN and five viewport sizes. No real email was sent. Production deployment and the controlled real internal-CV/applicant-confirmation test remain pending. Never declare this task operational until the real backend is inspected, deployed and tested.

## Recovery findings

The previous Personal Trainers deployment exposed `ready:false`. Its source used private Vercel Blob storage, had no automatic email delivery and no confirmed recipient. Its README recorded unavailable Blob configuration. That implementation was not reused and the old deployment was not changed or deleted.

## Verification

```text
node scripts/generate-localized-pages.mjs
node --test tests/leads.test.cjs tests/build.test.cjs
node scripts/serve-local.cjs
```

With Playwright and Chrome available, run `tests/browser-qa.cjs`, `tests/forms-browser.cjs` and `tests/interactions-browser.cjs`. Browser form success/failure tests intercept the transport locally and send no live emails. A live delivery test still requires an approved, configured transport.

## Production activation — 6 November 2026

- Confirmed `forms.bestgym.pt` is verified, with sending enabled; DKIM, SPF MX, SPF TXT and CNAME records all reported verified. No DNS records were changed.
- Created the dedicated `BEST GYM website production` sending-only key, restricted to that domain. Its value is stored only in Vercel Production as sensitive `RESEND_API_KEY`; no key value belongs in this repository.
- Configured Production `FORM_EMAIL_FROM` as `BEST GYM <formularios@forms.bestgym.pt>` and redeployed the existing approved `main`.
- Production `/api/leads?type=saoJoaoVip` returned `{"ready":true}`.
- Made one controlled submission through the production VIP page, clearly marked `TESTE TÉCNICO BLESS — ignorar inscrição`, with synthetic contact details. The backend returned HTTP 200, `ok:true` and Resend ID `01a1b124-dd7d-7cf4-863f-7ea8fd88f323`; the UI then displayed its success state. Resend subsequently reported `delivered` to the approved VIP recipient. This confirms recipient mail-server delivery, not inbox placement or human readership.
- November campaign copy, athlete-project positioning, São João address, photography and coming-soon status remain unchanged.
- Campaign artwork integration remains pending: the chat image preview was visible, but no original Feed or Stories image file was mounted in the execution environment. The supplied `/Volumes/...` path is on the originating computer. Keep `artwork` and `mobileArtwork` null until the originals are accessible; do not substitute generated or obsolete artwork.
