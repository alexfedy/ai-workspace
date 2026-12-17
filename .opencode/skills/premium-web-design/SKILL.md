---
name: premium-web-design
description: Use for ANY web UI, landing page, dashboard or component work. Whenever the user asks for a "modern" design, modern website, modern dashboard, or modern-looking UI, use this skill. Enforces a restrained, premium design language (Apple / Linear / Robinhood / Codex-app inspired) and bans generic AI-looking output.
---

# Premium Web Design

## Core philosophy
Premium = restraint + precision + confidence. Remove before adding. Every element must earn its place. Content is the hero; chrome (borders, shadows, containers, color) recedes.

## Vocabulary (use these terms when reasoning)
- Hierarchy: one clear focal point per viewport; 3 levels of emphasis max.
- Negative space: generous, deliberate; sections breathe (96-160px vertical on desktop).
- Chrome vs content: UI furniture is dimmer and quieter than the content it frames.
- Elevation: depth via surface lightness steps, not heavy drop shadows.
- Tracking: letter-spacing. Display type is tightened; small caps/labels loosened.
- Single accent: one chromatic color used sparingly as a signal.
- Density: product UI is dense and aligned; marketing is sparse and large.

## Typography
- One family (Inter / Inter Display / SF Pro / Geist). Optional serif ONLY for editorial headlines (Robinhood-style), plus mono for code/numbers.
- Display: 56-96px, weight 500-600 (not 800/900), line-height 1.0-1.1, letter-spacing -0.02em to -0.03em.
- Body: 15-17px marketing, 13-14px app UI, line-height 1.5-1.6, weight 400.
- Enable font features (Inter: "cv01","ss03"). Use tabular-nums for any numbers/prices.
- Max 2-3 sizes per section. Headlines short; muted subhead in secondary text color, max-width ~60ch.
- Fewer weights: 400, 500, 600 only.

## Color
- Neutral-first: 90%+ of the screen is neutral. Dark: near-black (#08090a-ish, never pure #000 with pure #fff text), text #f7f8f8 / secondary ~#8a8f98. Light: off-white (#fafafa / #f5f5f7), text #1d1d1f.
- Define colors in a perceptual space (OKLCH/LCH). Derive a theme from 3 inputs: base, accent, contrast. Surfaces step in lightness by 2-4% per elevation.
- Keep neutrals almost chroma-free; no blue-tinted gray washes.
- ONE accent (e.g. lavender-blue #5e6ad2, or Robinhood-style neon #CCFF00 on black). Used for primary CTA, focus, key data only.
- Semantic colors (green/red) only for real data states.
- Borders: 1px at 6-10% white/black alpha. Never gray-500 solid borders.
- NO gradients except one subtle, large, low-opacity ambient glow at most.

## Layout
- 4px base spacing scale (4, 8, 12, 16, 24, 32, 48, 64, 96, 128).
- 12-col grid, content max-width 1120-1280px; text max 60-70ch.
- Strong alignment: everything snaps to the same left edges. Modular, intentional grid, not centered-everything.
- Large radius consistency: 8px controls, 12-16px cards, full pill for buttons/tags. One radius family only.
- Alternate full-bleed sections with contained ones; use scale contrast (huge product image vs tiny label).

## Components
- Buttons: 2 variants only (primary solid, secondary ghost/border). Height 36-44px, no shadows, no gradients. Pill or 8px radius.
- Cards: flat surface 1 step lighter than background + hairline border. No shadow stacks. Avoid card-in-card.
- Navigation: slim, translucent blurred bar (backdrop-filter: blur(20px) saturate(180%)), 48-56px, tiny text.
- Sidebars slightly dimmer than main content area.
- Icons: one consistent line set, 1.5px stroke, 16-20px, muted color.
- Data (Robinhood): huge tabular numbers, minimal chart (1px line, no grid, no legend clutter), green/red only on change values.
- Product shots: real, large, cropped edge-to-edge UI screenshots/mockups beat illustration icons.

## Motion
- Subtle: 150-250ms, cubic-bezier(0.2, 0, 0, 1). Fade + 8-16px translate on scroll reveal, once.
- Hover = small lightness/opacity change, not scale bounce. Respect prefers-reduced-motion.
- Apple-style scroll storytelling OK: pinned sections, one idea per scroll step.

## Copy
- Short declarative headlines (3-8 words). No "Unlock", "Supercharge", "Seamless", "Elevate", "Revolutionize", "Empower".
- No emoji in UI. No filler stats or fake testimonials.

## Banned (AI-slop tells)
- Purple/indigo-to-pink gradients, gradient text, glowing blobs, glassmorphism everywhere.
- Rainbow or multi-accent palettes; colored icon badges in rounded squares.
- 3-column grid of identical feature cards with icon + title + blurb.
- Centered hero + two buttons + "trusted by" logo strip as default template.
- Heavy drop shadows, thick borders, everything rounded-3xl, emoji bullets.
- Bold 700-900 headings, default Tailwind blue/gray scales, system-ui fallback look.
- Lorem ipsum, stock avatars, placeholder gray boxes.

## Per-reference cues
- Apple: giant light-weight headlines, enormous whitespace, product imagery as hero, SF-like type with tight tracking, one blue link accent, alternating light/dark full-bleed sections.
- Linear: near-black canvas, achromatic with single lavender-blue accent, Inter Display headlines, hairline borders, dense aligned UI, dimmed sidebar, high content contrast.
- Robinhood: black/white/neutral with a single neon accent, custom geometric sans plus occasional warm serif headlines, modular grid, sharp mature photography, big numerals.
- Codex app: calm, utilitarian command-center UI; thread-and-diff centered layout, 14px UI text, mono for code, theme = base/accent/background/foreground, minimal chrome.

## Process checklist before finishing
1. Squint test: is there ONE obvious focal point?
2. Count colors: neutrals + 1 accent only?
3. Count font sizes/weights per screen; cut extras.
4. Check alignment and spacing against the 4px scale.
5. Remove one decoration. Then remove another.
6. Screenshot at 1440 and 390 widths, compare, fix.
