# Root Cause — Resend Production Email

Audit date: 2026-08-24  
Production: `https://www.ayebsolutions.com`

## Root cause

The Resend API key is valid and is intentionally restricted to sending email. The earlier `GET /domains` HTTP 401 response is therefore expected and is not evidence of an invalid key.

The configured `EMAIL_FROM` uses the `ayebsolutions.com` domain. A controlled request to `POST https://api.resend.com/emails` with that configured sender reached Resend and returned HTTP 403:

> The ayebsolutions.com domain is not verified.

Resend rejects the request before it creates a sending or provider message ID. This directly explains why Resend Dashboard → Sendings remains empty after contact submissions.

A second controlled provider-capability request used Resend's test sender and test recipient. The same restricted key successfully created a sending and returned a provider ID. The key therefore has send permission and should be kept.

Public DNS inspection also found no records at the conventional Resend sender locations checked during the audit:

- no TXT record at `resend._domainkey.ayebsolutions.com`
- no MX record at `send.ayebsolutions.com`
- no TXT record at `send.ayebsolutions.com`

The authoritative record names and values must be copied from the Resend domain-verification screen; they must not be invented from these conventional names.

## End-to-end trace

1. `/contact` renders the existing `ContactForm` Client Component.
2. React `useActionState` posts the form to `submitContactForm`.
3. `publicContactSchema` validates all fields, consent, length limits, and the honeypot.
4. The Server Action verifies same-origin request headers and derives privacy-bounded request metadata.
5. `ContactLeadsRepository.createPublicSubmission()` invokes the transactional Supabase submission path before any email is attempted.
6. After a lead ID is returned, the action loads public Site Settings and builds:
   - one customer acknowledgement; and
   - one internal notification when `contact_email` is configured.
7. `sendLeadEmail()` reads server-only `RESEND_API_KEY` and `EMAIL_FROM` and calls `new Resend(apiKey).emails.send()`, which uses Resend `POST /emails`.
8. `Promise.allSettled()` isolates both delivery attempts from the durable lead transaction.
9. `ContactLeadsRepository.recordEmail()` appends one history row for each distinct attempted message. A provider ID produces `sent/accepted`; a rejected attempt produces `failed/failed` with no provider ID.
10. The action returns success for the saved inquiry with accurate partial-failure text when any email attempt fails. It never asks the visitor to resubmit a lead that was already saved.

## Production evidence

The three most recent production leads were inspected through the authorized linked Supabase project without printing credentials or message bodies.

Each lead contains exactly two email-history rows:

| Email type               | Status   | Delivery status | Provider ID |
| ------------------------ | -------- | --------------- | ----------- |
| Customer acknowledgement | `failed` | `failed`        | absent      |
| Internal notification    | `failed` | `failed`        | absent      |

This proves the production form has executed the Server Action, created CRM leads, reached the email stage, and recorded both failed provider attempts. The two rows are two intentionally different messages, not duplicate sends.

The current Site Settings record has an internal notification recipient configured, so two outbound attempts per accepted contact inquiry are the established product behavior. No code or migration was changed to force the flow into one message.

## Controlled tests

### Configured Ayeb sender

- Endpoint: Resend `POST /emails`
- Key: existing restricted send-only key
- Sender: configured `EMAIL_FROM` (value not printed)
- Recipient: Resend controlled test recipient
- Result: HTTP 403 `validation_error`
- Provider ID: absent
- Sendings entry: not created
- Conclusion: sender domain is not verified

### Provider capability

- Endpoint: Resend `POST /emails`
- Key: same restricted send-only key
- Sender/recipient: Resend controlled test addresses
- Result: success
- Provider ID: present (value not printed)
- Conclusion: key is active and permitted to send

A raw multipart attempt against the deployed Next.js form transport returned HTTP 500 before a Server Action state was produced and created no CRM lead. It was not retried. The approved in-app browser runtime was unavailable, and the environment prevented a fallback headless-browser session. Consequently, no disposable production lead was added or deleted during this audit. Existing real production lead/history evidence was used without modifying customer data.

## Application assessment

No application-code defect was found in the contact-to-email path:

- the Server Action runs only after validation;
- the database transaction completes before delivery attempts;
- the Resend helper calls `POST /emails` through the official SDK;
- server-only variables are named consistently as `RESEND_API_KEY` and `EMAIL_FROM`;
- email errors are contained without rolling back the lead;
- failures are recorded honestly in CRM history;
- provider IDs are stored only on successful acceptance;
- no secrets are exposed to Client Components, logs, Git, or this report;
- RLS and authorization are unchanged.

The helper intentionally presents a generic delivery failure to application callers. This avoids exposing provider internals to public UI. The persistent history status remains truthful, although the schema does not store the provider's diagnostic text.

## Required secure fix

1. Open the authorized Resend account and add or select `ayebsolutions.com` under Domains.
2. Copy the exact DKIM, SPF/return-path, and MX records shown by Resend into the authoritative DNS provider.
3. Wait for DNS propagation and confirm Resend marks the domain **Verified**.
4. Keep the existing restricted send-only API key.
5. Keep `RESEND_API_KEY` server-only in Vercel Production.
6. Confirm Vercel Production `EMAIL_FROM` uses a mailbox on the verified domain, for example the currently configured sender address. Do not put this variable in `NEXT_PUBLIC_*`.
7. Redeploy Production after any Vercel environment-variable change so the new runtime receives it.
8. Submit one controlled inquiry through the rendered contact form using an authorized recipient.
9. Verify two expected Resend sendings: acknowledgement and internal notification.
10. Verify the CRM lead exists once and has two distinct `sent/accepted` history rows with unique provider IDs.
11. Verify actual inbox receipt before claiming delivery, then clean up the disposable lead according to the established policy.

The domain/DNS change cannot be made with the restricted send-only key and must be completed by an operator with access to both Resend Domains and the authoritative DNS provider.

## Status

- Root cause: **CONFIRMED**
- API-key send permission: **PASS**
- Application contact/CRM path: **PASS based on production lead/history evidence**
- Configured sender: **BLOCKED — Resend domain not verified**
- Successful production contact email: **BLOCKED until domain verification**
- Application code fix: **NOT REQUIRED**
- Database migration: **NOT REQUIRED**
