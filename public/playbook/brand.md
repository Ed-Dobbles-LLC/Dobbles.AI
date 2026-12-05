# BRAND.md — Annotated Edition

This is the visual design system module. It only loads when the session involves producing visual output — dashboards, slides, reports, web UIs. For everything else, it doesn't exist.

The important annotations are at the top. The palette specifics are shown for completeness but the design *decisions* are what matter.

> **Module trigger:** Load when the task produces anything visual. Skip for text, SQL, code review, research.

---

# BRAND.md — Dobbles.AI Visual Design System

Apply to visual output: dashboards, internal reports, Dobbles.AI-branded materials, web apps, the hub platform, intelligence briefings UI.

**Client-deliverable carve-out.** For client-facing materials, match the client's brand. This palette is the Dobbles.AI default, not a universal mandate. When in doubt, ask.

> **Why this is here:** The original brand file said "apply to ALL visual output — no exceptions." That would have fought me every time I built a Gamma deck for a client whose brand didn't match. The carve-out turns a rigid rule into a defensible default. Lesson: absolute rules in a doctrine are usually hiding a bug. If you find yourself writing "always" or "never," stop and ask what the exception is — because there's almost always one, and it's better to name it than to discover it in production.

## Colors

### Core palette

| Role | Name | Hex |
|------|------|-----|
| Primary / authority | Signal Navy | `#1C3563` |
| Accent / the one thing | Signal Green | `#008F5E` |
| Background light | Mist | `#F1F4F8` |
| Deepest dark | Ink | `#0D141E` |

### Supporting palette

| Role | Name | Hex |
|------|------|-----|
| Green that carries words | Deep Green | `#00704A` |
| Green on navy | Logo Green | `#50BB80` |
| Second data series | Navy Light | `#274A85` |
| Body text | Slate | `#334155` |
| Captions | Quiet | `#596678` |
| Errors only | Alert Red | `#C52020` |

### Usage rules
- Light is the default. Mist page, white cards, navy for nav bars, covers and section bands. Dark is a surface, not a mode.
- Roughly 60% navy, 30% neutral, 10% green. Green marks the one thing that matters in a view — a peak figure, the primary CTA, the `.AI`. Never a whole panel.
- Which green depends on the ground. Signal Green for fills, rules and display type on light. Deep Green wherever green carries body-size words or sits under white text. Logo Green on navy — the other two disappear there.
- Status is a mark, not a color. A ✓ or a word in green for good, a ✕ or a word in Alert Red for bad. No amber.
- Retired: coral `#DB5461`, the old navy `#060A57`, cream, teal, sky blue, cyan. If you see them, the artifact predates December 2026.
- Never use generic Bootstrap or Material blue.

> **Why this is here:** The specifics don't matter for you. The *pattern* does: every color has a semantic role, not just an aesthetic one. "Green for the one thing that matters, navy for authority" is a rule the model can actually apply. A palette without semantic assignments is a palette the model will misuse.

## Typography

| Use | Font | Weight |
|-----|------|--------|
| Display / covers | Montserrat | ExtraBold (800) |
| Headings / Labels | Montserrat | Bold (700) |
| Body / Data | Montserrat | Regular (400) |

Headings in navy, tight tracking. All-caps labels tracked wide (`letter-spacing: 0.05em` or more). Body in slate. Data values right-aligned. No serifs.

## Charts & Data Viz

- White or mist background (navy for a single hero chart)
- Grid lines: `#D0D7DF`
- The series that matters: green — Signal Green on light, Logo Green on navy
- Every other series: navy, then navy light, then slate
- **No 3D charts. No pie charts** unless the audience demands it. Prefer bar, line, scatter.

> **Why this is here:** The "no 3D, no pie" rule is doing real work. Without it, the model sometimes defaults to visualization choices that are legible in isolation but look amateur in an executive context. Explicit bans are easier to enforce than abstract taste instructions.

## Components

**Buttons.** Primary: Deep Green bg, white text. Secondary: transparent, navy border. Hover one step lighter, 200ms transition.

**KPI Cards.** White card on mist. Metric 32–48px bold in navy. Label 12px all-caps in Quiet gray. Trend: ✓ or ▲ in Deep Green for positive, Alert Red for negative.

## CSS Quick-Start

```css
:root {
  --color-bg:        #F1F4F8;
  --color-card:      #FFFFFF;
  --color-navy:      #1C3563;
  --color-green:     #008F5E;  /* fills, rules, display type on light */
  --color-green-ink: #00704A;  /* green text, fills under white text */
  --color-green-dk:  #50BB80;  /* green on navy */
  --color-text:      #334155;
  --color-quiet:     #596678;
  --color-line:      #D0D7DF;
  --font-main:       'Montserrat', 'Segoe UI', sans-serif;
}
```

> **Why this is here:** A CSS variable block at the bottom is a gift to the model. Instead of making it hunt through prose to find the right hex value, it can reference a var name. Tiny detail, real effect on generated code quality.

---

**Takeaway:** Your brand module should do three things. Assign semantic roles to colors so the model knows *when* to use which. Name explicit bans (no 3D, no pie) because they're easier to enforce than taste. Include a machine-readable quick-start so the model can reference rather than recall.
