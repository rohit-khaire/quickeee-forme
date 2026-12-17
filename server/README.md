# Server Directory (Intentionally Without a Running Backend)

This directory is intentionally kept **without** a running backend service, API server, database, or authentication layer.

## Why There Is No Backend

1. **Assignment Specification (`docs/Quickeee Engineering Assignment.pdf`)**:
   - Explicitly defines `BACKEND: None. Mock it.`
   - Instructs: *"No backend. Use your own JSON or any public mock API for products. Payments are fully mocked."*
   - Warns: *"Everything is mocked. Don't connect a real payment gateway, and don't collect or store real card details."*
2. **Project Rules (`.agents/rules/project-rules.md`)**:
   - Requires all catalog data, coupon evaluation, pricing totals, address management, and payment flows to run locally in `client/` with Zustand persistence (`localStorage`) and local Zod validation.
3. **Architectural Purpose**:
   - Keeping `server/` preserved as a non-running placeholder maintains a clean project boundary between client presentation/domain logic (`client/`) and any hypothetical future backend, without introducing unnecessary runtime complexity or violating assignment constraints.
