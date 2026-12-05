<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

- Saving math is re-run server-side; only admin-reviewed payments reach the internal idempotent credit function, because client confirmation is not payment proof.
- Payment orders require a valid non-demo receiving address through payment-settings.ts; simulated credits are disabled even if configuration is missing, because production savings must represent received money.
- Product photos use CDN links or private storage paths; product-images.functions.ts authenticates each read and checks current catalog visibility before returning image data, because reusable signed links bypass later visibility changes.
- UPI payee (upi_id/upi_name) is read from app_config inside createDemoOrder, which returns one UPI query string; PayDialog only prefixes app-specific schemes (PhonePe, GPay, Paytm…) so amounts never come from the client.
- Recharge goals save exactly the plan price with daily = rechargeDaily (rounded up); completed recharge goals are fulfilled manually by an admin via `admin_mark_fulfilled` (stores fulfilled_at/ref), because there is no recharge-provider API yet.
- Members may only update `status` (active/paused) on their own saving_goals (column grant + policy), so saved_amount/completion can only change through security-definer DB functions.
- app_config is readable by members only for an explicit whitelist of display keys (RLS policy "read member cfg"); payee/secret config (upi_id, upi_name) is read server-side with supabaseAdmin — add new member-visible keys to that policy.
- Direct product-images storage access is admin-only; members read enabled catalog images through the authenticated image function, so they cannot download arbitrary objects or mint reusable links.
- New accounts receive only the member role; admin assignment requires a trusted database administrator, because signup order must never confer privilege.
- Payment-reference submissions require a non-null authenticated owner and member-only execution grants, because SQL null comparisons do not reject anonymous callers.

- Recharge benefit labels must come from catalog data, and fee breakdowns must reuse savings helpers; reference screenshots are not a source of plan entitlements or pricing.
- Recharge history uses an owner-keyed paginated transaction query joined to recharge goals; receipts show stored amounts and only verified credit, because payment records are not proof of unreviewed funds or completed recharges.
