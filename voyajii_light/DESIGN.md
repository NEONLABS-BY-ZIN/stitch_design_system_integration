---
name: Voyajii Light
colors:
  surface: '#fef7ff'
  surface-dim: '#dfd7e5'
  surface-bright: '#fef7ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f9f1ff'
  surface-container: '#f3ebf9'
  surface-container-high: '#ede5f3'
  surface-container-highest: '#e7e0ee'
  on-surface: '#1d1a24'
  on-surface-variant: '#4a4455'
  inverse-surface: '#332f39'
  inverse-on-surface: '#f6eefc'
  outline: '#7b7486'
  outline-variant: '#ccc3d7'
  surface-tint: '#7233df'
  primary: '#5300b9'
  on-primary: '#ffffff'
  primary-container: '#6c2bd9'
  on-primary-container: '#dac7ff'
  inverse-primary: '#d2bcff'
  secondary: '#a14000'
  on-secondary: '#ffffff'
  secondary-container: '#ff6a00'
  on-secondary-container: '#571f00'
  tertiary: '#6d3000'
  on-tertiary: '#ffffff'
  tertiary-container: '#914200'
  on-tertiary-container: '#ffc3a1'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#eaddff'
  primary-fixed-dim: '#d2bcff'
  on-primary-fixed: '#25005a'
  on-primary-fixed-variant: '#5900c7'
  secondary-fixed: '#ffdbcc'
  secondary-fixed-dim: '#ffb694'
  on-secondary-fixed: '#351000'
  on-secondary-fixed-variant: '#7b2f00'
  tertiary-fixed: '#ffdbc8'
  tertiary-fixed-dim: '#ffb68b'
  on-tertiary-fixed: '#321200'
  on-tertiary-fixed-variant: '#753400'
  background: '#fef7ff'
  on-background: '#1d1a24'
  surface-variant: '#e7e0ee'
typography:
  h1:
    fontFamily: League Spartan
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  h2:
    fontFamily: League Spartan
    fontSize: 36px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  h3:
    fontFamily: League Spartan
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.0'
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 48px
  xl: 80px
  gutter: 24px
  margin: 32px
---

## Brand & Style

The design system is engineered to evoke a sense of energetic exploration and modern precision. It targets a tech-savvy demographic that values efficiency and visual clarity. By blending a clean, off-white foundation with high-energy electric hues, the system achieves a "Digital-First Travel" aesthetic.

The visual style is **High-Contrast / Modern**. It utilizes aggressive pops of Neon Orange for conversion-critical elements, balanced by the stability of Deep Indigo text and the fluidity of Electric Purple. The brand mark "Voyajii" must always feature the signature three dots—arranged horizontally—to symbolize the beginning, middle, and destination of a journey.

## Colors

The color palette centers on a high-contrast relationship between deep ink-like tones and vibrant synthetics. 

- **Electric Purple (#6C2BD9):** Used for primary brand moments, active states, and primary navigational elements.
- **Neon Orange (#FF6A00):** Reserved exclusively for high-priority Call-to-Action (CTA) buttons and urgent notifications.
- **Deep Indigo (#1F1147):** The core typeface color, ensuring maximum legibility and a premium feel.
- **Off White (#F8F7FC):** The expansive base background, providing a softer alternative to pure white to reduce eye strain.
- **White (#FFFFFF):** Used strictly for elevated card surfaces to distinguish them from the background.

## Typography

This design system employs a dual-font strategy to balance character with utility. **League Spartan** provides a geometric, bold authority for headlines, reflecting the adventurous spirit of the brand. Its wide apertures and modern construction make it ideal for large-scale display text.

**Inter** is utilized for all body copy, inputs, and UI labels. Its neutral, systematic nature ensures that dense information remains highly readable across all device types. Headings should lean into tighter letter-spacing and bold weights to maintain the brand’s punchy, modern edge.

## Layout & Spacing

The design system follows a **fluid grid** model based on a 12-column architecture. The spacing logic is rooted in an 8px rhythmic scale, ensuring mathematical harmony between components. 

Large-scale layouts should prioritize generous white space (using the `xl` unit) to allow the bold typography to breathe. Vertical rhythm is maintained through consistent use of the `md` unit for component grouping. Desktop gutters are fixed at 24px, while mobile margins compress to 16px to maximize screen real estate.

## Elevation & Depth

Hierarchy is established through **Ambient Shadows** and tonal layering. Unlike traditional material systems, the shadows in this design system are tinted with the brand’s Deep Indigo to maintain color harmony.

- **Level 0 (Base):** Off White (#F8F7FC) background.
- **Level 1 (Cards):** White (#FFFFFF) surface with a subtle 8% opacity Indigo shadow (0px 4px 20px).
- **Level 2 (Interactive):** Upon hover, cards lift further with a 12% opacity Indigo shadow (0px 12px 32px).
- **Overlays:** Modals and menus utilize a Backdrop Blur (12px) paired with a high-diffusion indigo shadow to create a sense of focused immersion.

## Shapes

The shape language is defined as **Rounded**, utilizing a 0.5rem (8px) base radius. This creates a approachable, friendly interface that contrasts effectively with the sharp, geometric angles of the League Spartan headers. 

- **Standard Components (Buttons, Inputs):** 8px corner radius.
- **Large Components (Cards, Modals):** 16px (1rem) corner radius.
- **Micro Components (Tags, Chips):** Fully pill-shaped for maximum distinction from square-format content.

## Components

- **Buttons:** Primary buttons use Electric Purple with white text. High-conversion CTAs (e.g., "Book Now") use Neon Orange. All buttons feature a subtle transition: deepening in color on hover.
- **Cards:** Defined by a pure white background and soft indigo shadows. Content within cards should have a padding of `md` (24px).
- **Inputs:** Use a white background with a 1px border of `accent_indigo_tint`. On focus, the border shifts to Electric Purple with a soft 2px outer glow.
- **Chips/Tags:** Used for categories. These should be pill-shaped with a light purple background (10% opacity of primary) and Electric Purple text.
- **Logo:** The 'Voyajii' wordmark is set in League Spartan Bold. It is followed by three dots of varying sizes or a consistent horizontal line, colored in Neon Orange to draw the eye.
- **Progress Indicators:** Use the three-dot motif from the logo to indicate loading states or multi-step processes, animating them in a sequence from left to right.