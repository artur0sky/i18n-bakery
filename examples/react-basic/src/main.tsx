import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { I18nProvider } from "@i18n-bakery/react";
import {
  HttpBackend,
  NumberFormatPlugin,
  CapitalizePlugin,
  ChromeTranslator,
  BrowserLanguageDetector,
} from "@i18n-bakery/core";

// Initialize plugins
const httpBackend = new HttpBackend();
const numberFormat = new NumberFormatPlugin();
const capitalize = new CapitalizePlugin();
// i18next-compatible detection: ?lng=, cookie, localStorage, navigator, <html lang>
const detector = new BrowserLanguageDetector();

const config = {
  // No `locale`: the detector picks it, falling back to fallbackLocale
  fallbackLocale: "en-US",
  supportedLocales: ["en-US", "es-MX", "it", "jp"],
  defaultNamespace: "common",
  plugins: [httpBackend, numberFormat, capitalize, detector],
  loader: httpBackend,
  // Fills keys missing in the active locale from en-US using the Chromium Translator API
  machineTranslator: new ChromeTranslator(),
  autoTranslate: true,
  speechable: false, // only texts marked speechable are read aloud
  debug: false,
};

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <I18nProvider config={config}>
      <App />
    </I18nProvider>
  </React.StrictMode>
);
