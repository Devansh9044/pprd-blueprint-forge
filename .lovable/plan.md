# Recharge aur Settings page ko professional banana

Aapki photos jaisa saaf, recharge-app wala look. Paise ka hisaab (daily saving, fee, goal banana) bilkul wahi rahega — sirf dikhawat badlegi.

## Recharge page (photo 2 jaisa)
1. Upar offer patti: peeli box, gift icon, "Get one month free recharge for one thousand users!" (Admin ka offer text yahin dikhega; neeche wala alag offer box hatega).
2. **Mobile number pehle** — bada number box, operator logo-gol ke saath, jaise PhonePe/Paytm me.
3. **Select Operator**: Jio, Airtel, Vi, BSNL ke card — gol rangeen letter (J/A/V/B), chuna hua card neeli border + tick.
4. **Plan filter chips** (side scroll): Popular Plans · 28 Days · 56 Days · 84 Days · 1 GB/Day · 1.5 GB/Day · 2 GB/Day.
5. **Plan card** har plan ke liye (list, ek ke neeche ek):
   - Bada ₹ price + "5G" tag, Validity, operator badge
   - Data / Voice / SMS teen column, OTT line (jahan pata ho)
   - Hisaab box: Original Recharge Price · Processing Fee (+₹, hara) · Total Amount (neela, bada) · Daily Total
   - Gehra neela "SELECT PLAN" button → goal banta hai aur payment khulta hai (jaise abhi).
6. Neeche chhota note: "Plans checked on …".

## Settings page (professional profile style)
1. Upar profile card: gol avatar (naam ke pehle akshar), naam, email, mobile, streak/rewards chhote chips.
2. Grouped list rows (icon + label + ›), recharge apps jaisa:
   - Account: Edit profile (naam, mobile — chhota panel khulta hai)
   - Preferences: Language (English / हिंदी toggle)
   - Payments: My Goals & History, Rewards
   - Help & Legal: Privacy Policy, Terms & Refund
   - Admin Panel (sirf admin ko)
3. Sign out button (laal outline), sabse neeche Delete account aur app version.

## Technical details
- Files: src/routes/_authenticated/recharge.tsx, settings.tsx; maybe naye semantic tokens (offer-yellow, operator colors, navy CTA) in src/styles.css.
- Data/voice/SMS/OTT plan ke `name`/`description` field se padha jayega; jo na mile woh row chhupa di jayegi. Koi DB badlav nahi.
- Fee = moduleFee("recharge"), daily = productDaily — server createGoal se same, kuch logic nahi badlega.
- Check: 360px mobile view par browser se dono page.

## Optional ideas
- Home page ka "Get Ready for Bigger Offers" banner (photo 1) aur Custom Saving ka "Win iPhone 17" card (photo 3) — alag se bana sakte hain.
