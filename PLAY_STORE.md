# Android / Play Store launch guide

## Current readiness

The app already has a standalone portrait web-app manifest, matching theme metadata, and correctly sized 192 px, 512 px, maskable and Apple touch icons. Privacy and terms pages also exist.

The following are not ready yet: a published production URL, an Android wrapper/AAB, a final Android package ID, signing setup, and a Play Console developer account.

## Phase 1 — Owner creates Play Console access

This must be completed by the owner because Google requires personal/business identity details and payment.

1. Sign in with a Google Account owned by the business/owner. The account holder must be at least 18.
2. Open the official [Play Console sign-up guide](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) and follow its sign-up link.
3. Accept the Developer Distribution Agreement and pay Google's one-time US$25 registration fee. Card acceptance varies by country; prepaid cards are not accepted.
4. Choose **Organization** for this commercial app because the business earns service fees. Do not choose a personal account merely to simplify setup.
5. Enter the legal business/developer details, contact email, phone number and public developer email. Complete the identity and organization verification Google requests. Organization accounts may require a D-U-N-S number and supporting organization documents.
6. Keep the Play Console login and recovery details with the owner. Never place them in this repository or app secrets.

Official references: [account types](https://support.google.com/googleplay/android-developer/answer/13634885) and [required account information](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en).

## Phase 2 — Phone-installable web app

The app now has a stable install ID, standalone full-screen launch, portrait orientation, four app shortcuts and an Android install control under Profile/Settings. Installation metadata was checked from the running app, and the install-control tests pass.

Real-phone installation and Android navigation still need verification after publishing. No offline/service-worker behavior has been added; add it only if explicitly requested.

## Phase 3 — Publish and package Android

1. Publish the current web app from Lovable so it has a stable public production URL.
2. Choose a permanent Android application/package ID before the first Play Console app is created. It cannot be changed for that store listing later.
3. Build the Android wrapper and signed AAB outside Lovable. This project remains the TanStack Start web app; native Android project code is not added to this repository.
4. If a Trusted Web Activity wrapper is used, configure Digital Asset Links on the production domain so the app opens without the browser address bar.
5. Enroll in Play App Signing and keep the upload key secure.

## Phase 4 — Store listing and policy forms

Prepare the app name, short and full descriptions, 512 px store icon, 1024×500 feature graphic and phone screenshots. Add the public privacy-policy URL.

Complete Play Console's Data safety, app access, content rating, target audience, ads and other applicable declarations accurately. Review the financial-features and payments declarations against the app's actual UPI collection, service-fee and admin-review behavior. Provide review testers a working test account if the app requires sign-in.

## Phase 5 — Test and release

Install the Android build on real phones, then verify sign-in, all saving flows, UPI app hand-off, payment-reference submission, receipts, images and deep links. Use Play Console internal/closed testing before production. New personal developer accounts can have additional closed-testing requirements; check the current requirement shown in Play Console.

Only submit for production review after payment and account deletion flows have been checked on the release build.
