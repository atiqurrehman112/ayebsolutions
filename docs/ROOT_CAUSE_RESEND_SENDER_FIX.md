# Root Cause — Resend Sender Fix

Date: 2026-08-24  
Production: `https://www.ayebsolutions.com`

## Previous sender domain

Vercel Production previously configured:

`EMAIL_FROM=Ayeb Solutions <hello@ayebsolutions.com>`

Resend rejected `POST /emails` with HTTP 403 because `ayebsolutions.com` is not verified in the authorized Resend account. Rejected requests did not receive a provider ID and therefore did not appear in Resend Sendings.

## Verified domain

The verified Resend domain is:

`ayebsolutions.site`

## Exact fix

Vercel Production now configures:

`EMAIL_FROM=Ayeb Solutions <hello@ayebsolutions.site>`

The value was overwritten directly in the linked Vercel project's Production environment. No API key was printed, changed, or committed. A new Production deployment was created so the Server Action runtime receives the updated value.

The source audit confirms `src/lib/email/leads.ts` is the only email sender boundary. Both customer acknowledgements and internal notifications call `sendLeadEmail()`, which passes `env.EMAIL_FROM` to the official Resend SDK. No sender address is hardcoded in the email implementation.

Occurrences of `hello@ayebsolutions.com` elsewhere are public business-contact or internal-recipient defaults. They were intentionally not changed because the requested fix is sender-only and recipient logic must remain unchanged.

No application code, CRM behavior, recipient logic, email-history behavior, RLS policy, database schema, or migration changed.

## Production verification

- Vercel Production `EMAIL_FROM`: `Ayeb Solutions <hello@ayebsolutions.site>`
- Corrected sender tested through Resend `POST /emails`: success
- Resend provider ID: returned and non-empty; value not printed
- Restricted send-only API key: retained
- Production redeployment: Ready
- `/contact`: HTTP 200 after deployment
- Migration dry-run: zero pending migrations
- Existing production CRM behavior: one lead per accepted submission and two distinct email attempts (acknowledgement plus internal notification)

The successful provider response proves the corrected sender and existing restricted key can create a Resend Sending. It does not by itself prove a newly rendered production contact form completed its full lifecycle.

The approved interactive browser was unavailable. Two scripted native form-transport attempts were rejected by Next.js with HTTP 500 before the Server Action ran; database verification confirmed they created zero leads. They were not retried, no disposable lead exists to clean up, and no form success was fabricated.

Therefore:

- sender configuration: **FIXED**
- provider acceptance for corrected sender: **PASS**
- provider message ID: **PASS**
- Production deployment: **PASS**
- new browser-driven contact submission: **BLOCKED BY TOOLING**
- new CRM/history verification after corrected sender: **BLOCKED until one rendered form submission is performed**
- duplicate test leads/history: **none created**

## Required final manual acceptance

Using a normal browser session, submit one controlled inquiry from `/contact`, then verify:

1. exactly one CRM lead is created;
2. one acknowledgement and one internal notification are attempted;
3. both Resend Sendings have unique provider IDs;
4. the lead has exactly two `sent/accepted` email-history rows with those provider IDs;
5. no duplicate lead or email-history row exists; and
6. authorized recipients receive the messages before claiming inbox delivery.
