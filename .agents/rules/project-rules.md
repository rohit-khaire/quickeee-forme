# Quickeee Project Engineering Rules

## Product
- Store name: FORME.
- Premium editorial ecommerce experience.
- Follow the Quickeee assignment PDF.
- Currency: INR (₹).
- Responsive from 360px to 1440px.

## Engineering
- React + TypeScript + Vite.
- Strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`). Avoid `any`.
- Styling with Tailwind CSS v4 via `@tailwindcss/vite` and design tokens in `client/src/styles/index.css`.
- Routing via `react-router-dom`.
- Validation and runtime schema parsing via `zod`.
- Use reusable components.
- Separate UI, business logic, data and state across `client/src/{app,pages,components,store,data,services,hooks,types,utils,styles}`.
- Zustand for shared shopping state.
- Keep pricing calculations in one service.
- Never duplicate business rules across screens.
- Avoid unnecessary dependencies.
- Keep `server/` without a running backend, database, or auth (documented in `server/README.md`).
- Record design tokens in `docs/design-system.md` and approved ADRs in `docs/decisions.md`.

## Design
- Maintain a consistent design system.
- No generic dashboard layouts.
- No excessive gradients or glassmorphism.
- Avoid excessive animation.
- Use meaningful typography and spacing.
- All interactive elements must work.
- Include loading, empty, error and success states.
- Follow accessibility best practices.

## Development Workflow
- Work on only the requested milestone.
- Inspect existing code before editing.
- Never rewrite unrelated files.
- Do not silently change architecture.
- Explain important implementation decisions.
- Run lint, type checks and relevant tests.
- Report incomplete requirements honestly.
- Ask before destructive operations.

## Business Rules
- Free delivery above ₹999.
- Delivery fee ₹49 otherwise.
- Only one coupon can be active.
- COD unavailable for orders of ₹5,000 or more.
- Totals must always be calculated centrally.
- Bag must persist after refresh.

## Payments
- Entirely mocked.
- No real payment gateway.
- Never transmit or persist real card details.
- Validate mock inputs locally.
- Block duplicate payment submissions.

## Submission
- Include Made with ❤️ by Rohit
  at the bottom of every screen.
- Maintain meaningful Git commits.
- Provide setup instructions in README.