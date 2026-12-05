# Coding Agent Direction

You are implementing the Doodle Portfolio. Read `DESIGN.md` before changing code. Treat it as the source of truth for the current design and scope.

## 1. Current objective

Implement **Task 01 — Landing page only**. Work until the user says the landing page is approved. Do not start About, Connect, Projects, project detail pages, or any later task on your own.

Do not silently reinterpret or replace the user's chosen direction. When a detail is still open in `DESIGN.md`, choose the least-invasive temporary implementation, label it clearly, and keep it easy to change.

## 2. Stack

Use:

- React
- TypeScript (strict mode)
- Vite
- GSAP
- `@gsap/react`
- Fontsource packages for Space Grotesk and Caveat
- Custom CSS with variables
- SVG assets / inline SVG components for independently animated elements

Do not add Three.js, a second motion library, a UI component framework, Tailwind, state-management libraries, or a backend for Task 01. Add dependencies only when a concrete requirement needs them.

## 3. Initial project setup

Use Node.js 22.12+ (or a newer Vite-compatible LTS release) and npm.

For a new empty folder:

```bash
npm create vite@latest . -- --template react-ts
npm install
npm install gsap @gsap/react @fontsource/space-grotesk @fontsource/caveat
```

If SVGs need to be imported as React components, either inline the SVG as a React component or add/configure SVGR only when necessary. Do not add an SVG plugin by default if inline SVG is sufficient.

Start the local development server:

```bash
npm run dev
```

Verify the production build before reporting completion:

```bash
npm run build
```

## 4. Git and GitHub setup

Use `doodle-portfolio` as the suggested repository name. Do not claim a remote GitHub repository has been created unless the user or an authorized GitHub integration actually creates it.

Initialize and make the first local commit:

```bash
git init
git add .
git commit -m "chore: scaffold doodle portfolio"
```

To create and push a GitHub repository with GitHub CLI, after the user has authenticated with `gh auth login`, use one of these commands depending on the user's visibility choice:

```bash
gh repo create doodle-portfolio --public --source=. --remote=origin --push
```

or

```bash
gh repo create doodle-portfolio --private --source=. --remote=origin --push
```

If GitHub CLI is unavailable, create the empty repository on GitHub and then add its remote using the URL GitHub provides. Never invent a remote URL or commit credentials, tokens, or `.env` files.

Commit in small, reviewable steps. Suggested first implementation commit:

```bash
git add .
git commit -m "feat: build landing page hero"
```

Do not merge or mark the task complete until the user has reviewed the result.

## 5. Suggested source structure

Keep the first implementation small and understandable. A suitable starting point is:

```text
src/
  components/
    SiteHeader.tsx
    HeroSection.tsx
    DoodleAvatar.tsx
  styles/
    tokens.css
    global.css
    landing.css
  App.tsx
  main.tsx
public/
  assets/
    avatar-light.svg
    avatar-dark.svg
    avatar-hello-01.svg
    avatar-hello-02.svg
    avatar-hello-03.svg
    avatar-hello-04.svg
    # Add frames 05 and 06 if the final sequence uses them.
DESIGN.md
AGENTS.md
```

The initial `avatar-light.svg` and `avatar-dark.svg` assets are included under `public/assets/` in the brief bundle. Copy them into the project unchanged before making any necessary SVG layer-separation work. The greeting frame files are not included yet and must be supplied or authored before the complete looping greeting can be considered finished.

### SVG Eye Tracking — Strict Requirements

- Keep eyeLashes stationary and above the pupils.
- Move left and right pupils independently.
- Use SVG clipPath to constrain each pupil inside its respective eye.
- Clamp movement within individual eye boundaries.
- Pupils must never escape the eye or overlap the eyelash outlines incorrectly.
- Track cursor position relative to the avatar.
- Smoothly return pupils to their neutral position when the cursor leaves.
- Never move the entire eye, glasses, or face.

Adapt this structure only when there is a clear technical reason. Do not create empty folders for future features.

## 6. Implementation rules

- Build the page from semantic React components. Keep the header, hero, and avatar behavior separate.
- Use the two selected font families only: Space Grotesk and Caveat.
- Use Caveat for the centered nav labels and small handwritten notes. Use Space Grotesk for the main hero typography and normal UI text.
- Store theme values in CSS custom properties. Avoid hard-coded colors scattered through components.
- Use the correct light/dark avatar asset. Do not use `filter: invert()` to manufacture the dark version.
- The dark avatar must retain black hair and white face/skin.
- Eye tracking must target separate pupil elements in the SVG. Never translate the entire glasses or face as a shortcut.
- The greeting animation should use 4–6 actual illustrated SVG frames when provided. Keep the sequence loop limited to hover/focus and restore the idle frame on exit/blur.
- If the source SVG is not separated into independently targetable parts, do the SVG preparation carefully before wiring the eye animation. Do not pretend a combined path can be animated by semantic part.
- Use GSAP timelines for the coordinated type reveal. Keep text visible and readable as soon as possible.
- Use `useGSAP` or an equivalent scoped GSAP context and clean up pointer listeners / animation instances on unmount.
- Support keyboard focus and `prefers-reduced-motion`.
- Keep touch behavior usable; do not make hover the only way to discover essential content.
- Do not add filler copy, fake credentials, fake projects, fake clients, or claims that the user has not supplied.

## 7. Visual QA before each handoff

Check the page at minimum at:

- Desktop: 1440 × 900
- Laptop: 1280 × 720
- Mobile: 390 × 844

Verify:

- centered transparent nav and exact four labels;
- typography/avatar split on desktop;
- typography then avatar on mobile;
- no clipping, horizontal overflow, or unreadable moving text;
- eye movement is subtle and constrained;
- greeting sequence starts/stops at the correct time;
- theme assets are correct, especially white skin + black hair in dark mode;
- reduced-motion state is stable;
- browser console has no errors;
- `npm run build` succeeds.



## 8. Handoff protocol

When Task 01 is implemented, report:

1. What was built.
2. Which acceptance checklist items pass.
3. Any asset or content still missing.
4. The local run command.
5. The commit hash, if a commit was made.



Then stop and wait for the user's review. Do not begin the next page or task until explicitly instructed.
