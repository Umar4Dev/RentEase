# RentEase Theme Colors & Usage Guide

## 🎨 Color Palette

### Primary Colors
```css
--color-primary: #414B32       /* Dark Green - Main brand color */
--color-primary-hover: #343D29 /* Darker Green - Hover state */
```

### Background Colors
```css
--color-canvas: #F4F0E6        /* Warm beige - Page background */
--color-sage: #E0DED0          /* Light sage - Subtle highlights */
--color-surface: #FFFFFF       /* Pure white - Cards & surfaces */
```

### Text Colors
```css
--color-ink: #252820           /* Near black - Primary text */
--color-muted: #77776D         /* Gray-green - Secondary text */
```

### Border & Accent
```css
--color-line: #E6E2D8          /* Soft beige - Borders */
--color-accent: #B7A17C        /* Warm tan - Accents */
```

---

## 🎯 Color Usage Guidelines

### Buttons

#### Primary Action Button (Main CTA)
```jsx
className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white 
           transition duration-200 hover:-translate-y-0.5 hover:shadow-md 
           active:translate-y-0 active:scale-[0.98]"
```
**Use for:** Main CTAs, Submit buttons, Primary actions

#### Secondary Action Button (Outline)
```jsx
className="rounded-lg border-2 border-line bg-white px-6 py-3 text-sm 
           font-medium text-ink transition hover:border-primary"
```
**Use for:** Secondary actions, Cancel buttons

#### White Button (on dark backgrounds)
```jsx
className="rounded-lg bg-white px-6 py-3 text-sm font-medium text-primary 
           transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
```
**Use for:** CTAs on dark green backgrounds

---

### Backgrounds

#### Page Background
```jsx
className="bg-canvas"  /* Warm beige */
```

#### Card/Surface
```jsx
className="bg-white"   /* Pure white */
```

#### Subtle Highlight
```jsx
className="bg-sage"    /* Light sage green */
```

#### Featured/Important Section
```jsx
className="bg-primary" /* Dark green */
```

---

### Text

#### Primary Heading
```jsx
className="text-ink font-display text-3xl font-semibold"
```

#### Body Text
```jsx
className="text-ink text-base"
```

#### Secondary/Meta Text
```jsx
className="text-muted text-sm"
```

#### Text on Dark Green
```jsx
className="text-white"
```

---

### Borders

#### Standard Border
```jsx
className="border border-line"
```

#### Active/Hover Border
```jsx
className="border border-primary"
```

---

### Icons

#### Icon Container (Badge)
```jsx
<div className="flex size-12 items-center justify-center rounded-full bg-sage">
  <Icon className="size-6 text-primary" strokeWidth={1.5} />
</div>
```

#### Icon in Button
```jsx
<Icon size={18} strokeWidth={1.5} className="text-white" />
```

---

## 📦 Component Patterns

### Card with Border
```jsx
<div className="rounded-xl border border-line bg-white p-6">
  {/* Content */}
</div>
```

### Card with Hover Effect
```jsx
<div className="rounded-xl border border-line bg-white p-6 
               transition-shadow hover:shadow-md">
  {/* Content */}
</div>
```

### Highlighted Box (Info/Warning)
```jsx
<div className="rounded-xl border border-line bg-sage p-4">
  <p className="text-sm text-ink">{/* Info text */}</p>
</div>
```

### Dark Featured Section
```jsx
<section className="rounded-xl border border-line bg-primary p-8">
  <h2 className="text-white">{/* White heading */}</h2>
  <p className="text-white/90">{/* Slightly transparent white text */}</p>
</section>
```

---

## 🎨 Visual Examples

### Primary Button States
```
Normal:    bg-primary (#414B32)
Hover:     -translate-y-0.5 + shadow-md
Active:    translate-y-0 + scale-[0.98]
Disabled:  opacity-50
```

### Badge/Chip Colors
```jsx
/* Success/Active */
className="bg-primary text-white"

/* Info */
className="bg-sage text-ink"

/* Neutral */
className="bg-line text-muted"
```

---

## ✅ Do's

✅ Use `bg-primary` for all primary action buttons
✅ Use `text-ink` for main content
✅ Use `text-muted` for secondary information
✅ Use `border-line` for subtle borders
✅ Use `bg-sage` for highlights and hover states
✅ Use `bg-canvas` for page backgrounds
✅ Use white text on dark green backgrounds

---

## ❌ Don'ts

❌ Don't use `bg-indigo-600` or other non-theme colors
❌ Don't use pure black (`#000000`) - use `text-ink` instead
❌ Don't use pure gray - use theme grays (`line`, `muted`)
❌ Don't mix color systems (stick to theme variables)

---

## 🔄 Migration Checklist

If updating existing components:

- [ ] Replace `bg-indigo-*` with `bg-primary`
- [ ] Replace `text-indigo-*` with `text-primary`
- [ ] Replace `border-indigo-*` with `border-primary`
- [ ] Replace `bg-gray-*` with `bg-sage` or `bg-line`
- [ ] Replace `text-gray-*` with `text-muted`
- [ ] Verify hover states use theme colors
- [ ] Check focus states use `ring-primary`

---

## 🎯 Common Combinations

### Product Card
```jsx
<div className="rounded-xl border border-line bg-white transition-shadow hover:shadow-md">
  <div className="bg-sage/40">{/* Image placeholder */}</div>
  <div className="p-4">
    <h3 className="text-ink font-semibold">{/* Title */}</h3>
    <p className="text-muted text-sm">{/* Description */}</p>
  </div>
</div>
```

### Category Card
```jsx
<Link className="rounded-xl border border-line bg-white p-4 
                transition-colors hover:border-primary">
  <Icon className="text-primary" />
  <span className="text-ink font-semibold">{/* Name */}</span>
  <span className="text-muted text-xs">{/* Price */}</span>
</Link>
```

### Status Badge
```jsx
<span className="rounded-full bg-primary px-2.5 py-1 
                text-xs font-medium text-white">
  Active
</span>
```

---

## 📱 Responsive Considerations

```jsx
/* Mobile-first approach */
className="p-4 md:p-6 lg:p-8"           /* Padding scales up */
className="text-sm md:text-base"        /* Font size increases */
className="gap-4 md:gap-6 lg:gap-8"     /* Gaps increase */
```

---

## 🌟 Special Effects

### Subtle Hover Lift
```jsx
className="transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
```

### Active Press
```jsx
className="active:translate-y-0 active:scale-[0.98]"
```

### Focus Ring
```jsx
className="focus:outline-none focus:ring-2 focus:ring-primary/20"
```

---

## 🎨 Opacity Variants

When you need transparency:

```jsx
/* Text on colored backgrounds */
className="text-white/90"       /* 90% opacity */
className="text-white/80"       /* 80% opacity */

/* Borders */
className="border-white/20"     /* 20% opacity */
className="border-primary/30"   /* 30% opacity */

/* Backgrounds */
className="bg-primary/10"       /* 10% opacity - subtle tint */
className="bg-sage/40"          /* 40% opacity - placeholder */
```

---

## 🎯 Ready-to-Use Classes

Copy these for quick styling:

### Primary Button
```
rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white transition duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98]
```

### Secondary Button
```
rounded-lg border-2 border-line bg-white px-6 py-3 text-sm font-medium text-ink transition hover:border-primary
```

### Product Card
```
rounded-xl border border-line bg-white transition-shadow hover:shadow-md
```

### Icon Badge
```
flex size-12 items-center justify-center rounded-full bg-sage
```

### Status Badge
```
rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-white
```

---

**Follow these guidelines to maintain visual consistency across the entire RentEase platform!** 🎨
