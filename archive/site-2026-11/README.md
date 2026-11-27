# Parked site code (November 2026)

Pages and components that were removed from the live site during the November 2026
redesign and kept here for later use: the business (solutions), developer and
individual pages, the earlier home sections, the old navigation and footer, team and
sector blocks, and the previous HTML landing page (`components/product`).

Nothing in this folder is compiled, linted, or scanned by Tailwind. Paths mirror where
each file used to live, so `components/home/HomeHero.tsx` here was
`components/home/HomeHero.tsx` in the app.

## Bringing something back

1. Copy the files you need back to their original paths.
2. They were written against the old design system. Restyle them with the current
   tokens and classes in `app/globals.css` (`shell`, `t-h1`, `t-lede`, `btn`, and so on)
   and use `components/site/Header` and `Footer` in place of the old `navbar` and
   `footer` components.
3. Their copy lives in `messages/*.json` under `home`, `solutions`, `developer`,
   `individual` and `about`. Those keys are still there. Six languages are missing a
   few `home.howItWorks` and `home.roles` keys; fill those in before going live.
4. The routes `/solutions`, `/developer` and `/individual` currently redirect
   (see `app/[locale]/(others)/*/page.tsx`). Replace the redirect with the page.
