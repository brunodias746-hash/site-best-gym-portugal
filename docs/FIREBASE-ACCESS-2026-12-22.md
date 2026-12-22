# Firebase forms activation — current access report

Verified on 22 December 2026 using the current Google Cloud browser session and refreshed official Firebase CLI authentication. Account: `brunodias746@gmail.com`; project: `bestgym-pt` / `954318040221` (BestGYM); website Hosting target: `bestgym`.

## Confirmed access and completed actions

- Browser IAM and the project IAM API agree on three unconditional roles: `roles/cloudfunctions.admin`, `roles/serviceusage.serviceUsageAdmin`, `roles/firebasehosting.admin`.
- `cloudfunctions.functions.list/get/create/update/setIamPolicy` and `serviceusage.services.enable` are granted. Cloud Run create/update/setIamPolicy also appear in the effective permission test.
- Cloud Functions API was already enabled. Cloud Build, Artifact Registry, Cloud Run and Secret Manager APIs were enabled successfully in one completed Service Usage batch operation. All five now report `ENABLED`.
- Billing was already enabled; no billing configuration was changed.
- Functions list now returns HTTP 200 with an empty list. Getting `projects/bestgym-pt/locations/europe-west1/functions/bestgymLeads` returns HTTP 404 `NOT_FOUND`. The old Functions/Service Usage HTTP 403 blockers have been resolved.

## Actual publication attempt and remaining blockers

Command: `firebase deploy --only functions:bestgym-web --project bestgym-pt --non-interactive`, using the existing official CLI and Node.js 22 runtime. The shared handler preparation and required API checks passed. Deployment stopped before creating a function:

```text
GET https://secretmanager.googleapis.com/v1/projects/bestgym-pt/secrets/RESEND_API_KEY
HTTP 403 PERMISSION_DENIED
Permission 'secretmanager.secrets.get' denied on resource (or it may not exist).
```

Further current checks:

| Check | Current result |
| --- | --- |
| Read `RESEND_API_KEY` metadata | HTTP 403, `secretmanager.secrets.get` |
| List project secrets | HTTP 403, `secretmanager.secrets.list` |
| List versions of `RESEND_API_KEY` | HTTP 403, `secretmanager.versions.list` |
| List service accounts | HTTP 403, `iam.serviceAccounts.list` |
| Test `iam.serviceAccounts.actAs` on `954318040221-compute@developer.gserviceaccount.com` | HTTP 200 with no granted permissions |
| Secret create/version add/secret IAM configuration permission tests | Not granted |

The CLI also enabled the Firebase Extensions API (confirmed `ENABLED` in the final check) and warned that it could not list existing extensions; that warning was nonfatal. No extension was installed, updated or removed. No secret payload was accessed; secret existence, versions and validity cannot be established from permission-denied responses.

## Scoped administrator action

Review [IAM for this project](https://console.cloud.google.com/iam-admin/iam?project=bestgym-pt) for `brunodias746@gmail.com`:

1. Permit management of the website's `RESEND_API_KEY`: metadata/version inspection, adding an approved key version when needed, and associating the function runtime account with that secret. Secret Manager Admin (`roles/secretmanager.admin`) can be scoped to this existing secret. If the secret is absent, the administrator can create it first or grant narrowly scoped project-level creation rights. Do not grant access to unrelated kiosk secrets.
2. Grant Service Account User (`roles/iam.serviceAccountUser`) on the intended runtime account, so `iam.serviceAccounts.actAs` is available. The current Gen 2 adapter uses the default account `954318040221-compute@developer.gserviceaccount.com`; an existing approved dedicated website account can be used instead after inspection.
3. To complete account inventory in the Console, allow `iam.serviceAccounts.list` at the project level, for example through Service Account Viewer. This read-only inventory permission is distinct from runtime impersonation.

The deployed runtime must be able to access only the required secret. No manual IAM bindings were changed during this audit. Other build/service-agent permissions will be verified at the next deployment stage; they have not yet failed in an actual build. References: [Google Secret Manager roles and least privilege](https://docs.cloud.google.com/secret-manager/docs/access-control), [Google Functions deployment IAM requirements](https://docs.cloud.google.com/functions/docs/reference/iam/roles).

## Production and verification

| Host | VIP, Contact, Franchising, PT, Built By Best | Careers |
| --- | --- | --- |
| `https://bestgym.pt` | HTTP 200, `ready:false`, `transport_pending` | Same unavailable response |
| `https://bestgym.web.app` | HTTP 200, `ready:false`, `transport_pending` | Same unavailable response |
| Existing Vercel host | HTTP 200, `ready:true` | HTTP 400, `ready:false` (type not deployed there) |

Readiness on Vercel is not a new delivery test. No real email was sent during this audit. The official Careers page correctly states that online submission is temporarily unavailable and data were not sent.

All 17 Node.js 22 tests passed: `tests/careers.test.cjs`, `tests/careers-http.test.cjs`, `tests/leads.test.cjs`, `tests/hosting-origin.test.cjs`. They validate PDF/DOCX and file content/size, the encoded full 5 MiB CV request, consent, all three RH mappings, separate applicant confirmation, provider acceptance, retries/idempotency, existing form schemas and official/Firebase origins. Email-provider responses are intercepted in these tests. Real CV delivery, RH receipt and applicant confirmation remain unverified in production.

Prepared configuration remains Node.js 22, Functions Gen 2, `europe-west1`, `RESEND_API_KEY` as a secret, and `FORM_EMAIL_FROM=BEST GYM <formularios@forms.bestgym.pt>`. It has not been activated on Firebase.

No Hosting release was made. Website Hosting remains on version `e831274dfd488d85`, with `/api/leads` mapped to the existing unavailable JSON response. The paused campaign, frontend/design, official domains, kiosk site `bestgym-pt`, `kiosk.bestgym.pt`, DNS/MX/SPF/DKIM, Vercel and Resend configuration were not modified.

## Current visual evidence

Two genuine Google Cloud Console screenshots were captured after reloading the current authenticated session. They show the account and project name with missing `secretmanager.secrets.list` and `iam.serviceAccounts.list`, respectively. Diagnostic token details were kept collapsed; no credentials are visible. The PNGs retain their native 1080 × 1729 resolution and are saved locally under:

`C:\Users\Bruno\OneDrive\Desktop\BEST GYM - Evidências de Acesso\2026-12-22`

The images are local deliverables, not public repository attachments. The API audit and failed deployment establish the HTTP 403 status; the screenshots show the Console's corresponding access-denied interfaces.
