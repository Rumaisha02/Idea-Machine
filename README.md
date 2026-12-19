# Idea Machine

A small tool for an AI film and music studio. Describe a song or short film, and get a YouTube title, description and hashtags in seconds.

**Live:** https://ideamachine-gold.vercel.app/
**Designed for mobile right now.** On desktop it shows as a centered mobile layout.

## Why this option
I picked Idea Machine over the Release Page and Release Tracker because it saves time on a task the studio repeats with every release. It also has more real UX to work through (empty, loading, error and copied states) than a static page.

## My process
1. **Planned the flow first:** splash, input, output. Kept scope tight: no login, no history, no database.
2. **Designed in Figma, mobile first.** Grayscale wireframes, then color, type and the toaster illustration.
3. **Built a working version before styling it,** so the logic was solid and the design could be applied after.
4. **Applied the design in CSS,** then tested on a phone and fixed what broke.
5. **Deployed on Vercel** with the API key stored as an environment variable.

I used AI to brainstorm and to help write code. The flow, layout, illustration and design decisions are mine.

## Design decisions
- **Toaster splash:** the "machine" literally pops out a YouTube-style toast. The Get started button appears only after the toast lands, so attention goes straight to it.
- **Clear instruction at the top of the input screen,** so a first-time user knows what to do.
- **Tone is free text and optional,** not a dropdown, so results feel less generic.
- **Copy and Regenerate on every section,** so nobody redoes everything for one bad title.
- **Palette:** deep red only for the main actions, warm off-white and black everywhere else, so the key action stands out.
- **States covered:** button loading and disabled, shimmer on sections being regenerated, plain-language errors under the button, copy confirmation.
- **Accessibility basics:** 16px inputs, visible focus rings, keyboard-friendly dropdown, reduced-motion support.

## Issues I ran into
| Problem | Fix |
|---|---|
| Gemini model was retired for new users | Moved the model name to an environment variable and updated it |
| "High demand" errors from the API | Added retries and backup models, plus a friendly error message |
| Exported toaster parts had other layers baked in | Re-exported each piece isolated, in the same frame size, so they stack and animate correctly |
| Native dropdown popped out of the mobile frame and couldn't be styled | Built a custom keyboard-accessible dropdown |
| Flat, plain background compared to the design | Rebuilt the gradient and grain in CSS |

## Tech
HTML, CSS and vanilla JS. One serverless function (`api/generate.js`) calls the Gemini API so the key never reaches the browser. Hosted on Vercel.

## Run locally
1. Add `GEMINI_API_KEY=your_key` to a `.env` file.
2. Run `vercel dev` and open `localhost:3000`.

## What I'd do next
- A proper desktop layout
- Three title options to pick from
- Save recent generations