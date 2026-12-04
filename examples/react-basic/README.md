# Tasting Sample (React Basic) 🍰

A simple slice of cake demonstrating how to use `i18n-bakery` in a React application with Vite.

## 📋 Recipe

- **Vite**: For fast baking.
- **React**: For the structure.
- **i18n-bakery**: For the flavor.

## 👩‍🍳 Instructions

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Start the oven (dev server):**
   ```bash
   pnpm dev
   ```

3. **Taste it:**
   Open `http://localhost:5173` and try switching languages.

4. **Check the bake:**
   ```bash
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm build
   ```

## 📝 Key Ingredients

Check out `src/shared/config/i18n.ts` to see the `I18nProvider` config: the HTTP loader, number and text plugins, language detector, Chromium translator, auto-translation defaults, and speech policy.

The Showcase's **Native** tab demonstrates browser language detection, auto-translation of default text, per-text opt-outs, speech synthesis, language-pack preparation, and i18next `cimode`. In Chromium with the Translator API, switch to another locale and the marked sample can be translated on-device from `en-US`; other browsers still show the API's unsupported state. The header's listen control appears only when speech is available and its text is marked `speechable`.

The model status changes while the pack is being prepared and refreshes afterwards. A failed preparation displays a localized message; retry when the download button is available. Model downloads and language-pair support depend on the browser and device, so the first preparation can take time.

The formatting samples use `NumberFormatPlugin`'s single-brace recipes, such as `{price|currency:USD}`. Percent inputs are whole percentages: `15` means 15%. The app uses Mustache for regular messages, so the ordinal sample separately applies `ICUMessageFormatter` to its localized ICU template.

The landing page includes a live pluralization preview: change the loaf count or select a different language in the header to see the translated result. The preview count is held in an in-memory Zustand store across route changes; the i18n provider remains the source of truth for the language. The install command can be copied when the browser's Clipboard API is available; otherwise it can be selected and copied manually.

The showcase, documentation, roadmap, and Tray pages share a sidebar for section navigation; on small screens it becomes a collapsible selector. The mobile header has a separate navigation menu. All pages use the same main container width. The layout and motion follow principles from [Vercel's Web Interface Guidelines](https://vercel.com/design/guidelines), including visible focus, responsive layouts, and reduced-motion support.

The initial locale is detected by `BrowserLanguageDetector` using `?lng=`, cookie, localStorage, navigator, and `<html lang>` (in that priority order). For example, open `/?lng=it` to try query-string detection. The Japanese locale uses its standard language tag, `ja`.

The source follows a small Vite + React layout: `src/app` composes providers and routes, `src/pages` contains route views, `src/templates` provides the shared shell, `src/components/organisms` contains page sections, and `src/shared` holds configuration, hooks, and reusable UI.

## 🚀 Serving the Sample (Firebase Hosting)

From the workspace root, build the sample and deploy the static output using a
locally supplied Firebase project ID:

```bash
pnpm build
pnpm dlx firebase-tools@15.38.1 login
pnpm dlx firebase-tools@15.38.1 deploy --only hosting --project "$FIREBASE_PROJECT"
```

Set `FIREBASE_PROJECT` in your local shell. Do not commit project aliases,
credentials, access tokens, or local environment files. The shared Hosting
configuration uses SPA rewrites, security headers, immutable cache headers for
hashed assets, and revalidation for locale files.
