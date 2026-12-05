# Doodle Portfolio — Design Specification

> **Current phase:** Task 01 — Landing page only  
> **Status:** In progress — do not start the next phase until this page is reviewed and approved.

## 1. Product direction

Build a personal developer portfolio that feels like an interactive, hand-drawn sketchbook brought to life. The drawings should be deliberately simple and charming—not childish, messy, or professionally over-illustrated. The polish should come from layout, typography, timing, and interaction quality.

The experience should feel cinematic, but the content must remain readable and immediately accessible. Motion supports the content; it must not become an obstacle to it.

### Visual principles

- Simple doodle / stick-character language with consistent line weight.
- Clean layout and strong spacing; do not make the page look like a cluttered notebook.
- Space Grotesk provides the clean, modern structure.
- Caveat provides occasional handwritten personality.
- Use the supplied avatar artwork as the visual anchor. Do not replace it with a generic illustration.
- Avoid generic gradients, glassmorphism, glowing cards, excessive rounded containers, and random decorative doodles unless approved later.

### SVG Eye Tracking — Strict Requirements

- Keep eyeLashes stationary and above the pupils.
- Move left and right pupils independently.
- Use SVG clipPath to constrain each pupil inside its respective eye.
- Clamp movement within individual eye boundaries.
- Pupils must never escape the eye or overlap the eyelash outlines incorrectly.
- Track cursor position relative to the avatar.
- Smoothly return pupils to their neutral position when the cursor leaves.
- Never move the entire eye, glasses, or face.

## 2. Current task scope

Build only the first viewport / landing-page hero:

1. Transparent header with the four requested navigation labels.
2. Split hero layout: typography on the left, avatar on the right.
3. Kinetic / drawing-inspired typography entrance.
4. Avatar eye tracking and hover greeting animation.
5. Responsive behavior and accessibility fallbacks.

**Do not build** About, Connect, or Projects content sections in this task. Do not add project cards, contact forms, skill sections, a footer, a CMS, authentication, or backend functionality. Do not move to another task until the user approves this landing page.

## 3. Stack decisions

| Area | Choice | Reason |
|---|---|---|
| UI | React + TypeScript | Component structure and safer handling of interactive SVG parts |
| Build tool | Vite | Lightweight React development/build setup |
| Animation | GSAP + `@gsap/react` | One animation system for coordinated timelines, SVG motion, and pointer responses |
| Styling | Custom CSS + CSS variables | Precise control over the bespoke layout and theme variants |
| Fonts | Space Grotesk + Caveat | The selected type pairing |
| Illustration | SVG | Scalable, theme-aware artwork with individually targetable parts |

Do not add Three.js for this task. The current design is two-dimensional and does not need a 3D runtime. Do not add a second animation library. Do not add a UI component library or Tailwind unless the user explicitly changes the stack direction.

## 4. Typography

The font pairing is locked:

- **Space Grotesk:** main hero typography, any future section headings, body text, and general UI text.
- **Caveat:** centered navigation labels and occasional handwritten annotations / accents.

Use local/self-hosted font files through Fontsource. Avoid using Caveat for long body copy. Do not introduce a third font without approval.

## 5. Header

- The header has **no background panel**. It sits directly on the page background.
- Place the navigation group horizontally centered in the viewport.
- Show only these four labels, in this exact order: `Home`, `About`, `Connect`, `Projects`.
- Do not add a logo, avatar, CTA button, social icons, theme toggle, or extra header content.
- Use Caveat for the navigation labels. Keep the labels legible and give them comfortable spacing.
- The header should remain visually quiet so the hero owns the attention.
- In Task 01, do not invent the future sections just to make the links work. Keep destinations clearly marked as pending until those sections are implemented; do not point all items to `#` without explanation.

## 6. Hero layout

### Desktop

- A two-column composition: **typography on the left, avatar on the right**.
- Vertically align both sides as one composed hero, not as two unrelated cards.
- Use generous negative space and a clear visual hierarchy.
- The hero should occupy most of the initial viewport without requiring the user to scroll to understand the page.
- Do not add unrequested buttons or supporting sections.

### Mobile / narrow screens

- Stack the typography first and the avatar second.
- Keep the avatar large enough for its expression and headphones to remain recognizable.
- Keep navigation centered and prevent it from wrapping awkwardly or causing horizontal overflow.
- Scale typography fluidly with `clamp()` and allow intentional line breaks where needed.

## 7. Hero typography animation

**Reference:** [Buttermax](https://buttermax.net/). Use it as motion inspiration, not as a layout or asset to copy.

The hero type should enter with a drawing-inspired / kinetic reveal. The intended feeling is that the typography is being assembled or revealed by hand rather than simply fading in.

Implementation direction:

- Use a GSAP timeline to coordinate the entrance.
- Use a masked reveal, clipped movement, or carefully staggered character/word motion for the main text.
- A small inline SVG underline or hand-drawn accent may use stroke-dash animation to strengthen the drawn feeling.
- Keep the final text fully readable and stable.
- Motion should be deliberate and relatively brief. Do not delay access to the page behind a long intro.
- Do not animate every letter with unrelated random movement. Use one coherent technique and controlled staggering.
- Do not reproduce Buttermax's exact content, layout, or proprietary artwork.

The actual hero wording has not been finalized. Keep the text in one easy-to-edit place and do not invent personal claims, job titles, achievements, or client statements.

## 8. Avatar interactions

Use the provided doodle avatar as the base character. It wears a hoodie, glasses, and headphones around the neck. Preserve its simple hand-drawn style.

### 8.1 Eye tracking

- The character's pupils / eye elements should subtly follow the pointer while the pointer is inside the avatar's interaction area.
- Track the pointer relative to the avatar container, not the entire browser window.
- Clamp movement to a very small range so the eyes remain inside the glasses and do not look detached.
- Smooth the response; avoid jitter or instant snapping.
- Only the eye/pupil elements may move. Do not move the glasses, face, hair, or entire avatar to fake eye tracking.
- On touch devices, use a neutral forward-facing gaze. Do not require touch dragging.

**SVG preparation requirement:** the current traced SVG exports may have combined linework in large paths. Before eye tracking can work correctly, expose semantic SVG groups/elements for at least the left and right pupils (for example `#left-pupil` and `#right-pupil`). Preserve the original drawing while separating only the parts that need independent movement. Do not attempt to animate an inseparable combined path.

### 8.2 Hover greeting

- When the pointer enters the avatar interaction area, transition from the idle avatar to a friendly **Hello** expression/variant.
- The greeting should use approximately **4–6 hand-drawn SVG frames** and loop only while hovered.
- On pointer leave, return smoothly to the idle avatar.
- Prefer a quick, subtle frame sequence or cross-fade that feels like a little hand-drawn reaction—not a loud pop or a full character transformation.
- Do not create a fake frame loop by randomly scaling or shaking the entire avatar.
- Keep the animation implementation ready to accept the 4–6 frame SVG assets. If those assets are not yet present, mark the missing frames clearly rather than pretending the finished animation exists.
- Keyboard users must be able to trigger the same greeting by focusing the avatar's interactive control. Ensure the avatar has an accessible label.

### 8.3 Avatar asset variants and themes

Prepare two theme-aware variants; never create the dark variant by applying a CSS invert filter to the light variant.

- **Light theme artwork:** black linework / black hair with a light face.
- **Dark theme artwork:** white linework, black hair, and a **white face / skin**.
- Keep the background transparent so the SVG sits naturally on the page background.
- Use the correct variant for the active theme, or use theme-controlled SVG fills/strokes where the artwork supports it.
- Do not recolor the black hair to white in dark mode.

The overall site theme and accent color are not fully locked yet. Build the color system with CSS variables so the final values can be adjusted without rewriting components. Do not hard-code a large accent-color treatment into the hero.

## 9. Motion, accessibility, and performance

- Respect `prefers-reduced-motion`. When reduced motion is requested, show the final readable hero state and disable non-essential animated reveals, eye tracking, and looping hover frames.
- All navigation items and interactive avatar behavior must be keyboard accessible.
- Ensure sufficient text contrast in both themes.
- Animate transforms, opacity, and SVG attributes where possible. Avoid repeated layout-triggering animation.
- Keep pointer tracking lightweight and clean up listeners / animation instances on unmount.
- Use GSAP through `@gsap/react` / `useGSAP` where appropriate so animations are properly scoped and reverted during React cleanup.
- Do not use an autoplaying video or a heavy canvas/WebGL effect for this task.

## 10. Acceptance checklist for Task 01

The task is ready for review only when all applicable points are true:

- [ ] React + TypeScript + Vite project starts locally and produces a successful production build.
- [ ] Header is transparent and contains only Home, About, Connect, Projects, centered horizontally.
- [ ] Header labels use Caveat; main interface and hero typography use Space Grotesk.
- [ ] Hero has typography on the left and the avatar on the right on desktop.
- [ ] Mobile layout stacks cleanly with no horizontal overflow.
- [ ] Typography reveal feels hand-drawn / kinetic, remains legible, and completes without a long wait.
- [ ] Avatar eye tracking moves only the eye/pupil elements and stays subtle.
- [ ] Hover/focus greeting uses the intended 4–6 SVG frames when those assets are available; it loops only while active and returns to idle afterward.
- [ ] Light and dark avatar variants are correct; dark mode has a white face and black hair, not a simple negative/invert effect.
- [ ] Reduced-motion preference is respected.
- [ ] No unrequested page sections or features have been added.

## 11. Open decisions — do not guess silently

- Final hero headline / supporting copy.
- Whether the first shipped theme is dark-only or includes a visible theme switch.
- Final accent color, if any.
- Final source SVG layers and the 4–6 greeting frame assets.
- Whether the four navigation destinations are implemented as sections or separate routes in a later task.

Record these as open decisions and keep implementation easy to revise. Do not expand the scope to resolve them.
