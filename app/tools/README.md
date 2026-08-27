## Public mirror source

This public repository mirrors the canonical AeroVia tool surfaces:

- Route UI: `apps/aerovia/src/app/(main)/(resources)/(sections)/tools/(tools)` → `app/tools/(tools)`
- Tool catalog and calculation logic: `packages/backend/tools` → `packages/backend/tools`
- Shared tool components: the tool-facing subset of `packages/ui/src` → `packages/ui/src`

The public mirror replaces private account-backed author and unit-preference integrations with standalone equivalents.
When adding a tool, keep its route folder portable and update the catalog, shared logic manifest, theory, and operation
tests together.
