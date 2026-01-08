# Product Requirements Document (PRD)

## 1. Product Overview

### Product Name
Personal Portfolio Website

### Owner
Flutter Developer / UI–UX Engineer (Portfolio Owner)

### Purpose
Build a modern, light, professional portfolio website whose primary goal is to **get the owner hired or shortlisted**, while also showcasing **UI/UX thinking and engineering taste**. The portfolio must be long‑lived, easy to update, SEO‑friendly, and simple to maintain.

The portfolio is a **product**, not a static page. It is designed to grow over time without rewrites.

---

## 2. Problem Statement

Most developer portfolios:
- Are visually generic or over‑designed
- Fail to show design thinking
- Are hard to update
- Over‑engineer backend systems

This portfolio must:
- Communicate credibility in under 30 seconds
- Feel intentional and curated
- Balance simplicity with polish
- Avoid unnecessary technical complexity

---

## 3. Goals & Success Criteria

### Primary Goal
Increase hiring opportunities (jobs, internships) by clearly demonstrating skills, taste, and thinking.

### Secondary Goals
- Demonstrate strong UI/UX awareness
- Present projects as real products, not demos
- Be maintainable by the owner using simple JSON edits

### Success Criteria
- Recruiter can understand the owner’s value within 30 seconds
- Portfolio feels fast, smooth, and intentional
- Projects are easy to browse and understand
- New projects/skills can be added without backend work
- Lighthouse scores are strong (performance & SEO)

---

## 4. Target Users

### Primary Users
- Recruiters
- Hiring managers
- Technical interviewers

### Secondary Users
- Designers
- Fellow developers
- The portfolio owner (content management)

---

## 5. Core UX Principles

- **Clarity over cleverness**
- **Minimal but not empty**
- **Motion with purpose**
- **Design supports content, not vice versa**
- **Accessibility is not optional**

---

## 6. Information Architecture

Main Sections (one section per viewport):
1. Hero
2. Projects
3. Skills
4. UI/UX Case Studies
5. Call to Action
6. Footer

Each section maps to a **custom scroll dot** and snap position.

---

## 7. Scroll & Navigation System

### Custom Scroll Indicator
- Native browser scrollbar hidden
- Fixed vertical dot navigation
- One dot per main section
- Active section highlighted
- Dots are clickable and keyboard‑navigable

### Scroll Behavior
- Scroll snaps section‑by‑section
- Mouse wheel → next/previous section
- Keyboard arrows → next/previous section
- Smooth transitions with subtle motion

### Accessibility
- Keyboard navigation fully supported
- Focus states visible
- Fallback to native scroll on unsupported environments

---

## 8. Section Requirements

### 8.1 Hero Section

**Purpose:** First impression

**Includes:**
- Logo / name
- Short professional headline
- Role descriptor (Flutter Developer, UI/UX‑focused)
- Clear positioning statement

**Behavior:**
- Subtle entrance animation
- No overwhelming motion

---

### 8.2 Projects Section

**Purpose:** Primary proof of skill

**Includes:**
- Project cards
- Each project links to its own dedicated page

**Project Card Requirements:**
- Project name
- Short description
- Key tech stack
- Visual preview

---

### 8.3 Individual Project Pages (App‑Style)

Each project has its own page, inspired by app store pages.

**Includes:**
- Hero section with project name
- Screenshot gallery
- Overview
- Role & responsibilities
- Tech stack
- Challenges & solutions
- Outcome / learnings

**SEO:**
- Unique metadata per project

---

### 8.4 Skills Section

**Purpose:** Quick competency scan

**Includes:**
- Categorized skills (Frontend, Flutter, UI/UX, Tools)
- Visual hierarchy

**Data Source:**
- `skills.json`

---

### 8.5 UI/UX Case Studies Section

**Purpose:** Differentiation

**Includes:**
- Design problems
- Process highlights
- Before/after visuals
- Reasoning behind decisions

---

### 8.6 Call to Action Section

**Purpose:** Conversion

**Includes:**
- Clear invitation (Contact, Resume, LinkedIn)
- Minimal distraction

---

### 8.7 Footer

**Includes:**
- Copyright
- External links (GitHub, LinkedIn)
- Optional minimal navigation

---

## 9. Content Management Strategy

### Source of Truth
Local JSON files committed to the repository.

```
/content
  ├─ projects.json
  ├─ skills.json
  └─ case-studies.json
```

### Update Flow
1. Edit JSON
2. Push to GitHub
3. Automatic redeploy (Vercel / Netlify)

No database, no admin UI, no authentication.

---

## 10. Non‑Functional Requirements

### Performance
- Fast initial load
- Minimal JS execution

### SEO
- Static generation
- Metadata per page
- Clean URLs

### Accessibility
- Keyboard navigation
- Sufficient contrast
- Semantic HTML

### Maintainability
- Simple file structure
- Predictable patterns
- Minimal abstractions

---

## 11. Technical Constraints (Locked)

- Framework: Next.js (App Router)
- Language: TypeScript
- Styling: Tailwind CSS
- Animations: Framer Motion
- Content: JSON files
- Hosting: Vercel (or Netlify)

---

## 12. Future Considerations (Planned, Post‑V1)

These features are **intentionally excluded from V1** but must be considered in architecture decisions so they can be added later without refactoring.

### 12.1 Admin Dashboard (Owner‑Only)

**Purpose:**
Allow the portfolio owner to manage content without directly editing JSON files.

**Scope (Future):**
- Add / edit / remove projects
- Add / edit skills
- Manage UI/UX case studies

This dashboard is:
- Extremely simple
- Intended for a single user (the owner)
- Not designed for public or multi‑user access

---

### 12.2 Secret Routing to Admin Dashboard

**Requirement:**
- The admin dashboard must **not** be discoverable through normal navigation
- No visible buttons or links in the public UI

**Examples of acceptable approaches (to be decided later):**
- Secret URL path known only to the owner
- Hidden keyboard shortcut
- Conditional routing triggered by a specific action

Security is *lightweight but intentional*, appropriate for a personal portfolio.

---

### 12.3 Simple Login Page

**Purpose:**
Prevent accidental or unauthorized access to the admin dashboard.

**Constraints:**
- Very simple authentication
- No full authentication system in V1
- Designed only to protect owner‑only routes

Implementation details will be decided later and must not affect the public site performance or complexity.

---

## 13. Out of Scope

- Backend services
- Authentication systems
- Real‑time features
- Analytics dashboards

---

## 14. Final Notes

This portfolio must feel:
- Confident
- Intentional
- Calm
- Professional

Every decision should answer one question:
**“Does this help someone decide to hire me?”**

