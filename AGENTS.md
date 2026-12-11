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

- Panda screens live as self-contained files in src/panda/<section>/ (auth, wallet, marketplace, business, credit, investments, community, finance), mirroring the GitHub repo layout, and are loaded client-only via import.meta.glob (src/lib/panda-screens.ts) — they were authored as standalone browser components.
- Keep external agent collections as pinned, reference-only snapshots under .agent-library/; select and read relevant non-skill profiles using its README.md and manifest.json during implementation and review, adapting only compatible advice to the existing project and platform constraints, because upstream personas must not replace project rules or activate hooks, services, skills, or an autonomous runtime.
- Scope catalog search reducers with from="/" to infer required filters; cross-route home links and navigation supply all catalog search fields so route validation remains type-safe.
- Mount the original marketplace assembly client-only through the screen registry; lazy-load its bricks through that same registry to preserve browser boundaries and a single inventory.
- Keep original demonstration screens visibly separate from Cloud-backed catalog/store actions; mounting a screen must never be represented as a live payment, booking, call, or forecast.

- Keep shared Panda identity in owner-only Cloud profiles; contact phone collection is not SMS, NIDA or corporate verification. Economic participation does not assign privileged roles.
- The root owns the sole auth-event subscriber and recovery handoff; private identity fetches require server auth and user-scoped query keys to prevent stale-account data.
- Launch navigation exposes Orders & Escrow, never a stored-value wallet; original sample tools remain explicitly previews until their production stage.
- Use PandaEmbeddedScreenContext to suppress a brick's standalone navigation inside the assembly, so original screens share one navigation owner.
- Scope seller loader and component query keys to the authenticated route's user ID; bind password recovery to the root's account-specific recovery event, not URL text.
- Update listing stock and price through authenticated, owner-policy-protected server commands matching the prior values, so stale edits do not silently overwrite newer inventory.
