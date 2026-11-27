import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, waitFor, cleanup, fireEvent } from '@testing-library/react';
import React from 'react';
import { I18nConfig, MachineTranslator, MachineTranslationStatus } from '@i18n-bakery/core';
import { I18nProvider, SpeakButton, TranslationPackButton } from '../src';

function config(status: MachineTranslationStatus, prepare = vi.fn(async () => undefined)): I18nConfig {
  const translator: MachineTranslator = {
    availability: async () => status,
    prepare,
    translate: async t => t
  };
  return { locale: 'es', fallbackLocale: 'en', machineTranslator: translator };
}

const mount = (cfg: I18nConfig, ui: React.ReactElement) =>
  render(React.createElement(I18nProvider, { config: cfg }, ui));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('native tools UI', () => {
  it('hides the speak button when speech is unsupported', () => {
    const { container } = mount(config('available'), React.createElement(SpeakButton, { text: 'Hola' }));
    expect(container.querySelector('button')).toBeNull();
  });

  it('shows the speak button when speech is supported', async () => {
    vi.stubGlobal('speechSynthesis', { speak: vi.fn(), cancel: vi.fn() });
    vi.stubGlobal('SpeechSynthesisUtterance', class {});
    mount(config('available'), React.createElement(SpeakButton, { text: 'Hola', label: 'Listen' }));
    expect(await screen.findByRole('button', { name: 'Listen' })).toBeTruthy();
  });

  it('i18nKey buttons follow the speechable flags', async () => {
    vi.stubGlobal('speechSynthesis', { speak: vi.fn(), cancel: vi.fn() });
    vi.stubGlobal('SpeechSynthesisUtterance', class {});
    const off = mount(config('available'), React.createElement(SpeakButton, { i18nKey: 'a', defaultText: 'Hi' }));
    await new Promise(r => setTimeout(r, 10));
    expect(off.container.querySelector('button')).toBeNull();
    cleanup();
    mount(config('available'), React.createElement(SpeakButton, { i18nKey: 'a', defaultText: 'Hi', speechable: true, label: 'Listen' }));
    expect(await screen.findByRole('button', { name: 'Listen' })).toBeTruthy();
  });

  it('hides the pack button unless a download is needed', async () => {
    const { container } = mount(config('available'), React.createElement(TranslationPackButton));
    await new Promise(r => setTimeout(r, 10));
    expect(container.querySelector('button')).toBeNull();
  });

  it('hides the pack button on engines without the Translator API', async () => {
    const { container } = mount(config('unsupported'), React.createElement(TranslationPackButton));
    await new Promise(r => setTimeout(r, 10));
    expect(container.querySelector('button')).toBeNull();
  });

  it('offers the download and prepares the pack on click', async () => {
    const prepare = vi.fn(async () => undefined);
    mount(config('downloadable', prepare), React.createElement(TranslationPackButton));
    const button = await screen.findByRole('button');
    fireEvent.click(button);
    await waitFor(() => expect(prepare).toHaveBeenCalledTimes(1));
  });
});
