# Roadmap

## Speed and payment polish
- [x] Check visitor speed data — unavailable until the app is published; database queries checked instead
- [x] Open payments before QR generation, cache catalog/config longer and skip off-screen product rendering
- [x] Add a server-calculated demo payment preview with no order, savings, rewards or streak credit
- [ ] Verify the signed-in real and demo payment flows — session access unavailable for the user-managed backend

## Android / Play Store launch
- [x] First step chosen: make the web app installable and feel like a real Android app
- [x] Add standalone launch metadata, app shortcuts and an Android install control in Settings
- [ ] Verify installation and Android navigation on a real phone — requires the published app and a physical device
- [ ] Create and verify the owner's Google Play Console developer account — owner must provide identity details and pay Google's registration fee
- [ ] Publish the app on its public production URL — owner publishes from Lovable
- [ ] Create and test the Android wrapper/AAB outside Lovable — requires a final package ID and Android signing setup
- [ ] Complete Play Console listing, Data safety, content rating and release review — requires owner Play Console access

- [x] Recharge transaction history with statuses, dates and individual receipts
- [ ] Verify recharge history and receipts with real signed-in payments — session access unavailable for the user-managed backend

- [x] Fix only the seven selected security findings: signup privileges, payment-reference ownership, simulated credits and private photo access

- [x] Real market prices for phones, iPhones, laptops, bikes (one-time, 17 Nov 2026)
- [x] Current recharge plans for Jio, Airtel, Vi, BSNL
- [x] Recharge system: SIM company → validity → plan; admin "To recharge" list with reference number
- [ ] Automatic recharge through a recharge provider — needs the owner's provider account (not requested yet)

- [x] Professional Recharge and Settings redesign with unchanged savings rules
- [ ] Verify redesigned pages while signed in — session access unavailable for the user-managed backend
- [x] Custom saving bina goal ke + har payment pe apna amount (daily button ya type karke)
