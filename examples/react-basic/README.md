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

## 📝 Key Ingredients

Check out `src/main.tsx` to see how the `I18nProvider` is configured with a custom loader and the `ChromeTranslator`.

In Chromium 138+ (Chrome, and Edge where the API ships), switch to a locale with missing strings: they are translated on-device from `en-US`. The header shows a listen button (when speech is available) and an "Enable on-device translation" button (only while a language pack must be downloaded). Both disappear in browsers without these APIs. The language is picked by `BrowserLanguageDetector` (i18next-compatible: `?lng=es-MX`, cookie, localStorage, navigator, `<html lang>`), and the listen button only shows because its text is marked `speechable`.
