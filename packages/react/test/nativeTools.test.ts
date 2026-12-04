import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, waitFor, cleanup, fireEvent } from '@testing-library/react';
import React from 'react';
import { I18nConfig, MachineTranslator, MachineTranslationStatus } from '@i18n-bakery/core';
import { I18nProvider, SpeakButton, TranslationPackButton, useMachineTranslation } from '../src';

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

  it('updates another readiness consumer after preparation', async () => {
    let status: MachineTranslationStatus = 'downloadable';
    let finish!: () => void;
    const translator: MachineTranslator = {
      availability: async () => status,
      prepare: () => new Promise<void>(resolve => { finish = () => { status = 'available'; resolve(); }; }),
      translate: async text => text
    };
    const Status = () => React.createElement('span', null, useMachineTranslation().status);
    mount(
      { locale: 'es', fallbackLocale: 'en', machineTranslator: translator, autoTranslateOptions: { notifyDelayMs: 0 } },
      React.createElement(React.Fragment, null, React.createElement(Status), React.createElement(TranslationPackButton))
    );
    expect(await screen.findByText('downloadable')).toBeTruthy();
    fireEvent.click(await screen.findByRole('button'));
    expect(await screen.findByText('downloading')).toBeTruthy();
    expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(true);
    finish();
    expect(await screen.findByText('available')).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole('button')).toBeNull());
  });

  it('reports a preparation failure and allows a successful retry', async () => {
    const prepare = vi.fn()
      .mockRejectedValueOnce(new Error('download failed'))
      .mockResolvedValueOnce(undefined);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      mount(config('downloadable', prepare), React.createElement(TranslationPackButton, { errorMessage: 'Try again' }));
      fireEvent.click(await screen.findByRole('button'));
      expect((await screen.findByRole('alert')).textContent).toBe('Try again');
      expect(error).toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button'));
      await waitFor(() => expect(prepare).toHaveBeenCalledTimes(2));
      await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    } finally {
      error.mockRestore();
    }
  });

  it('clears a preparation error when another button prepares the same pack', async () => {
    let status: MachineTranslationStatus = 'downloadable';
    const prepare = vi.fn()
      .mockRejectedValueOnce(new Error('download failed'))
      .mockImplementationOnce(async () => { status = 'available'; });
    const translator: MachineTranslator = {
      availability: async () => status,
      prepare,
      translate: async text => text
    };
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      mount(
        { locale: 'es', fallbackLocale: 'en', machineTranslator: translator, autoTranslateOptions: { notifyDelayMs: 0 } },
        React.createElement(React.Fragment, null,
          React.createElement(TranslationPackButton, { label: 'First' }),
          React.createElement(TranslationPackButton, { label: 'Second' }))
      );
      fireEvent.click(await screen.findByRole('button', { name: 'First' }));
      expect(await screen.findByRole('alert')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Second' }));
      await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
      await waitFor(() => expect(screen.queryByRole('button', { name: 'First' })).toBeNull());
    } finally {
      error.mockRestore();
    }
  });
});
