# Selected Work — Interactive Portfolio Template

A single-page interactive portfolio showcase built with **React**, **Tailwind CSS v4**, **GSAP (ScrollTrigger)**, **Lenis**, and a **WebGL2 cloth simulation** on project cards.

---

## Tech Stack

- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS v4 + Inter (`500` Medium & `700` Bold)
- **Scroll & Motion**: GSAP (`ScrollTrigger`) + Lenis smooth scroll
- **3D Cloth Effect**: Custom WebGL2 mesh + Verlet/constraint physics (`src/cloth/sim.ts`)
- **Icons**: `@phosphor-icons/react`

---

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

---

## Project Structure

```text
├── imgs/                          # Project poster/thumbnail images
│   ├── centerproject.png
│   ├── project1poster.png
│   ├── project2poster.png
│   ├── project3poster.png
│   └── project4poster.png
├── index.html                     # Google Fonts (Inter) & page title
├── src/
│   ├── cloth/sim.ts               # Cloth physics simulation
│   ├── components/
│   │   ├── ClothImage.jsx         # WebGL2 cloth renderer per project card
│   │   ├── Header.jsx             # Top bar (READY TO EXPLORE? / SELECTED WORK / Year)
│   │   ├── IntroStatement.jsx     # Line-by-line scroll-filled center statement
│   │   └── ProjectCarousel.jsx    # Infinite angled project card carousel
│   ├── data/
│   │   └── projects.js            # Intro text lines & project list (edit here!)
│   ├── utils/
│   │   └── carouselMath.js        # Infinite arc positioning math
│   ├── index.css                  # Tailwind import & theme color tokens
│   └── App.jsx                    # Lenis + GSAP ScrollTrigger timeline
```

---

## How to Use This as a Template (What to Customize)

You only need to update **content and images**—all scroll choreography, circle transitions, and cloth physics stay intact automatically.

### 1. Replace Project Images (`imgs/`)
- Put your own square or poster images inside `imgs/` (recommended: `1:1` aspect ratio, e.g. `800×800` or `1000×1000`).
- Either overwrite the existing files (`centerproject.png`, `project1poster.png`–`project4poster.png`) or add new ones and import them in `src/data/projects.js`.

### 2. Update Projects & Center Intro Text (`src/data/projects.js`)
- **`INTRO_LINES`**: Update the 3 short lines that appear inside the white circle and fill black on scroll. Keep each line roughly the same character length so it fits cleanly inside the circle.
- **`PROJECTS`**: Edit or add items in the `PROJECTS` array:
  - `id`: unique slug string
  - `title`: short project name
  - `description`: 1–2 line summary (automatically clamped to 2 lines with `...`)
  - `url`: live domain without `https://` (e.g. `yourdomain.com`)
  - `image`: imported image from `imgs/`

### 3. Update Header Text & Year (`src/components/Header.jsx`)
- Change `READY TO EXPLORE?` (the initial sliding headline).
- Change `SELECTED WORK` and its subtitle `a collection of things i've made.`.
- Change `2026` to your current year or label.

### 4. Update Browser Tab Title & Theme Colors (`index.html`, `src/index.css`)
- **`index.html`**: Update `<title>Works</title>` to your name or studio title.
- **`src/index.css`**: Update brand colors if needed (`#01CC60` green background, `#000000` black text, `#CFCFCF` muted text/dot).

---

## Copy-Paste AI Prompt (To Customize Everything Automatically)

If you are using an AI coding assistant with this template, paste this prompt with your own details:

> "Do not change any UI layout, GSAP animations, scroll timings, or WebGL cloth physics. Only update the content and images for my portfolio:
> 1. Replace the images in `imgs/` and update the imports in `src/data/projects.js`.
> 2. Update `INTRO_LINES` in `src/data/projects.js` to: `[Line 1, Line 2, Line 3]`.
> 3. Update `PROJECTS` in `src/data/projects.js` with my projects (title, 2-line description, URL without https, and image).
> 4. Update `src/components/Header.jsx` (`READY TO EXPLORE?`, `SELECTED WORK`, subtitle, and year `2026`) and `<title>` in `index.html`."
