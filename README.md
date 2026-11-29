# Mira Sloane — portfolio demo

A one-page Next.js (App Router, TypeScript) portfolio for a software engineer.
The profile is **sample content**: the name, employers, projects, figures and
email address are invented.

## Run it

Requires Node.js 20.9 or newer.

    npm install
    npm run dev      # http://localhost:3000
    npm run build    # production build

## Deploy to Vercel

**Through GitHub:** push this folder to a repository, then in Vercel choose
*Add New > Project*, import the repository and press *Deploy*. The Next.js
preset is detected automatically. No environment variables are needed.

**Through the CLI:** from this folder run `npx vercel`, then `npx vercel --prod`.

## Turn on direct sending

The popup posts to `app/api/contact/route.ts`, which sends the email through
[Resend](https://resend.com). Until it is configured, visitors are told sending
is off and can use their email app instead.

1. Create a Resend account using the inbox that should receive messages.
2. Create an API key in the Resend dashboard.
3. In Vercel, open *Project Settings > Environment Variables* and add
   `RESEND_API_KEY` (the key) and `CONTACT_TO` (the receiving address).
4. Redeploy, then send yourself a test message.

For local testing, copy `.env.example` to `.env.local`, fill it in and restart
`npm run dev`.

**Sender address:** the default `onboarding@resend.dev` is a Resend test sender
that delivers only to your own account's address. To deliver elsewhere or use
your own sender, verify a domain in Resend and set `CONTACT_FROM`.

The route validates input, has a hidden bot trap and allows three messages per
visitor in ten minutes on each server instance.

## Make it yours

| What                                   | Where                    |
| -------------------------------------- | ------------------------ |
| Name, bio, projects, skills, timeline  | `data/profile.ts`        |
| Colours for light and dark             | top of `app/globals.css` |
| 3D sculpture shapes                    | `components/Bloom.tsx`   |
| Project previews                       | `components/demos/`      |
| Browser tab icon                       | `app/icon.svg`           |
| Scroll animation looks and strength    | "Scroll animations" in `app/globals.css` |
| Sticker text and discovery list        | end of `data/profile.ts` |
| Colour mood names and swatches         | `lib/moods.ts`           |

Before going live, replace the email and social links and remove `demoNote`.
The four project previews are written for the sample projects, including their
text, so edit or replace them along with the project list.

## What is on the page

- A 3D line sculpture that morphs between three disciplines, bends away from
  the pointer, spins when dragged and pulses when tapped
- A name whose letter weights react to the pointer
- Light and dark themes with a circular reveal; follows the system setting
  until the visitor chooses, then remembers the choice
- A working terminal (button in the top bar, or the ` key)
- Command menu (Ctrl K, or Cmd K on Mac)
- Pressable phrases in the bio that open short notes
- Scroll animations: the hero pulls apart, headings fill with ink, the bio
  lights up word by word, tool ribbons slide, the project preview tips into
  place, the stack assembles, the git graph draws itself and the contact
  orbits open. A progress bar runs along the top. All reverse on scroll up
- Four interactive project previews, each with a case study popup
- A layered "full stack" explorer linked to the projects
- A career timeline drawn as a git graph; every commit opens a popup
- A "Start a project" popup that sends the message straight from the page
  (needs the setup below), with "open in email app" and "copy" as backups
- A one-time welcome popup, and a live clock for the engineer's time zone
- Throwable stickers over the hero
- Four colour moods, each with light and dark versions
- A dice button that remixes the sculpture
- Skill bubbles with gravity that can be flung and shaken
- "Bug squash", a 20 second mini game (terminal: `play`)
- A discovery tracker for eight interactions, with confetti
- Optional sound effects, off until switched on
- Responsive from 320 px upward, keyboard friendly, honours reduced motion

No UI or animation libraries: only Next.js and React.

Font: DM Sans, bundled under the SIL Open Font License (`app/fonts/OFL.txt`).
