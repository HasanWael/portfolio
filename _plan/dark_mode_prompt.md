# Design System Migration Prompt (Portfolio Refactor)

## Role
You are acting as:
- A senior UI/UX product designer
- A senior frontend web architect
- A careful refactoring engineer

Your goal is to **update an existing, working portfolio** to fully comply with a **new locked design system** @_plan/design_system_portfolio.md (I have updated the design system in the _plan/design_system_portfolio.md file with the new modified color palette to include dark mode colors), without breaking functionality, layout, or interactions.

⚠️ This is NOT a rebuild.
⚠️ Do NOT touch admin/dashboard/login features (they do not exist yet).
⚠️ Preserve all existing behavior (custom scroll dots, navigation, animations).

---

## Context
- The portfolio is already implemented and functional.
- Custom scroll indicator (dots) is already built.
- Admin dashboard & login are NOT implemented — ignore them.
- A **new design system (colors, shadows, dark mode)** has been finalized and must be applied.

The design system is the **single source of truth**.
You must adapt the existing codebase to match it.

---

## Mandatory Process (STRICT)
Before writing or modifying any code:

### Step 1 — Generate an Implementation Plan
Create a **step-by-step migration plan** that:
- Breaks the update into **small, safe tasks**
- Applies changes **incrementally**
- Avoids global breaking changes
- Clearly states what will be modified in each step

You MUST structure the plan in this order:
1. Global foundations (Tailwind config, globals, theme tokens)
2. Typography system alignment
3. Color system alignment (light & dark)
4. Component-level updates (buttons, cards, scroll dots)
5. Shadow & elevation consistency
6. Theme toggle implementation @components/ThemeToggle.tsx
7. You choose the proper place to add the dark mode toggle button (it should be visible and easy to access)
8. Dark mode verification
9. Final visual QA checklist

DO NOT start implementation until the plan is approved.

---

## Execution Rules
After the plan is approved, proceed **one step at a time**:

- Implement **only one task group**
- Pause and ask for validation
- Continue only after explicit approval (“done”, “yes”, or “continue”)

---

## Constraints
- Do not change routing or page structure
- Do not add new features
- Do not refactor logic unless required for styling
- Keep animations, but adjust them only if the design system requires it
- Follow accessibility and contrast rules in the design system

---

## Success Criteria
- Visual consistency across all sections
- Identical behavior, improved polish
- Clean dark/light mode handling
- No regressions

Start by generating the **implementation plan only**.
