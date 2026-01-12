# Portfolio Design System

This document defines the **design system** for the personal portfolio website. It serves as a single source of truth for UI consistency, accessibility, performance, and implementation using **Next.js + Tailwind CSS + Framer Motion**.

---

## 1. Color System

### 1.1 Base Palette

```ts
colors: {
  white: '#FFFFFF',
  offWhite: '#FAFAFA',
  black: '#121212',
  nearBlack: '#0A0A0A',

  // Dark mode base
  darkBackground: '#121212',
  darkSurface: '#1E1E1E',
  darkSurfaceElevated: '#2A2A2A',
}
```
### 1.2 Semantic Color Tokens

**Light Mode**
- Background: `#FFFFFF`
- Surface: `#FAFAFA`
- Primary Text: `#0A0A0A`
- Secondary Text: `#666666`
- Border: `#E5E5E5`

**Dark Mode**
- Background: `#121212`
- Surface: `#1E1E1E`
- Surface Elevated: `#2A2A2A`
- Primary Text: `#FFFFFF`
- Secondary Text: `#B3B3B3`
- Border: `#2A2A2A`

### 1.3 Gray Scale

```ts
gray: {
  100: '#F5F5F5',
  200: '#E5E5E5',
  300: '#D4D4D4',
  600: '#666666',
  900: '#999999',

  darkTextSecondary: '#B3B3B3',
  darkBorder: '#2A2A2A',
}
```

### 1.4 Accent Color — Electric Blue

```ts
accent: {
  DEFAULT: '#0066FF',
  hover: '#0052CC',
  light: '#3384FF',
  rgb: '0, 102, 255',
}
```

### Usage Rules

- Primary CTA buttons: `bg-accent hover:bg-accent-hover`
- Active navigation dots: `bg-accent border-accent`
- Links on hover: `text-accent`
- Focus rings: `ring-accent`
- Glow effects: `shadow-[0_0_24px_rgba(0,102,255,0.3)]`

---

## 2. Typography System

### 2.1 Font Configuration

```ts
fontFamily: {
  sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
  mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
}
```

### 2.2 Font Size Scale

```ts
fontSize: {
  xs: ['clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem)', { lineHeight: '1.5' }],
  sm: ['clamp(0.875rem, 0.8rem + 0.375vw, 1rem)', { lineHeight: '1.5' }],
  base: ['clamp(1rem, 0.95rem + 0.25vw, 1.125rem)', { lineHeight: '1.75' }],
  lg: ['clamp(1.125rem, 1rem + 0.625vw, 1.5rem)', { lineHeight: '1.5' }],
  xl: ['clamp(1.5rem, 1.3rem + 1vw, 2rem)', { lineHeight: '1.5' }],
  '2xl': ['clamp(2rem, 1.6rem + 2vw, 3rem)', { lineHeight: '1.2' }],
  '3xl': ['clamp(2.5rem, 2rem + 2.5vw, 4rem)', { lineHeight: '1.2' }],
  '4xl': ['clamp(3rem, 2.5rem + 3vw, 5rem)', { lineHeight: '1.2' }],
}
```

### 2.3 Typography Usage Map

| Element | Tailwind Classes | Use Case |
|------|------------------|---------|
| Hero Headline | `text-4xl font-bold` | Main title |
| Section Title | `text-3xl font-semibold` | Section headers |
| Subsection | `text-xl font-semibold` | Sub-headers |
| Body Text | `text-base leading-relaxed` | Paragraphs |
| Small Text | `text-sm` | Labels |
| Code / Tech | `font-mono text-sm` | Tech stack |
| Button Text | `text-base font-semibold` | CTAs |

---

## 3. Spacing System

```ts
spacing: {
  'section-y': 'clamp(4rem, 8vw, 8rem)',
  'section-x': 'clamp(1.5rem, 5vw, 4rem)',
}
```

Usage:
- Section vertical padding: `py-section-y`
- Section horizontal padding: `px-section-x`
- Element gaps: `gap-4`, `gap-8`, `gap-16`

---

## 4. Layout System

### 4.1 Container

```ts
container: {
  center: true,
  padding: { DEFAULT: '1.5rem', sm: '2rem', lg: '4rem' },
  screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px' },
}
```

Usage:
```html
<div class="container mx-auto"></div>
```

### 4.2 Grid

```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"></div>
```

---

## 5. Component Styles

### 5.1 Buttons

**Primary Button**
```ts
bg-accent hover:bg-accent-hover text-white px-8 py-4 rounded-lg font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg
```

**Secondary Button**
```ts
border-2 border-black text-black hover:bg-black hover:text-white px-8 py-4 rounded-lg transition-all
```

**Ghost Button**
```ts
relative after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-accent hover:after:w-full
```

### 5.2 Cards

```ts
bg-white border border-gray-200 rounded-xl p-6 hover:border-accent hover:-translate-y-1 hover:shadow-xl transition-all
```

---

## 6. Custom Scroll Indicator

- One dot per section
- Scroll-snap navigation
- Animated active state

```tsx
<nav aria-label="Section navigation" className="fixed right-8 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-4">
  {sections.map((section, index) => (
    <button
      key={section.id}
      aria-label={`Navigate to ${section.name}`}
      className={active ? 'bg-accent scale-130' : 'bg-gray-300 hover:scale-115'}
    />
  ))}
</nav>
```

Sections:
- Hero
- Projects
- Skills
- UI/UX Case Studies
- Call to Action
- Footer

---

## 7. Animation System

### Timing

```ts
transitionTimingFunction: {
  smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
}
```

### Framer Motion Example

```tsx
<motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} />
```

---

## 8. Shadows

```ts
boxShadow: {
  md: '0 4px 8px rgba(0,0,0,0.08)',
  xl: '0 12px 24px rgba(0,0,0,0.15)',
  'accent-glow': '0 0 24px rgba(0,102,255,0.3)',
}
```

---

## 9. Border Radius

```ts
borderRadius: {
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  full: '9999px',
}
```

---

## 10. Scrollbar Handling

```css
body::-webkit-scrollbar { display: none; }
```

---

## 11. Iconography

- Library: **Lucide React**
- Sizes: 16 / 24 / 32 / 48px

---

## 12. Performance Targets

- Initial load < 2s
- Lighthouse ≥ 95
- Core Web Vitals: green

---

## 13. Accessibility Checklist

- Keyboard navigable
- ARIA labels
- WCAG AA contrast
- Focus rings enabled

---

## 14. Deployment

- Hosting: **Vercel**
- Framework: Next.js
- Styling: Tailwind CSS

---

**This design system prioritizes clarity, restraint, and intentional motion.**

