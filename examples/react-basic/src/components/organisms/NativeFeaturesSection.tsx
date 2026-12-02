import { useEffect, useMemo, useRef, useState } from 'react'
import {
  detectNativeCapabilities,
  type MachineTranslationStatus,
} from '@i18n-bakery/core'
import {
  SpeakButton,
  TranslationPackButton,
  useI18n,
  useTranslation,
} from '@i18n-bakery/react'
import { IconLanguage, IconRobot, IconVolume, IconBraces } from '@tabler/icons-react'
import { browserLanguageDetector } from '../../shared/config/i18n'
import { Card } from '../../shared/ui/molecules/Card'
import { CodeSnippet } from '../../shared/ui/molecules/CodeSnippet'
import { TestItem } from '../../shared/ui/molecules/TestItem'

const machineTextKey = 'showcase:nativeMachineSample'
const literalTextKey = 'showcase:nativeLiteralSample'
const machineText = 'Fresh bread comes out of the oven every morning.'
const literalText = 'This sample stays in its source language.'

const STATUS_LABEL_KEYS: Record<MachineTranslationStatus, string> = {
  unsupported: 'nativeDemo.translation.status.unsupported',
  unavailable: 'nativeDemo.translation.status.unavailable',
  downloadable: 'nativeDemo.translation.status.downloadable',
  downloading: 'nativeDemo.translation.status.downloading',
  available: 'nativeDemo.translation.status.available',
}

export function NativeFeaturesSection() {
  const { t, i18n } = useTranslation('showcase')
  const { locale, setLocale } = useI18n()
  const [translationStatus, setTranslationStatus] = useState<{
    locale: string
    value: MachineTranslationStatus
  }>({ locale: '', value: 'unsupported' })
  const capabilities = useMemo(() => detectNativeCapabilities(), [])
  const detectedLocales = browserLanguageDetector.detectAll()
  const detectedLocale = browserLanguageDetector.detect()
  const previousLocale = useRef(locale === 'cimode' ? 'en-US' : locale)
  const status =
    locale === 'en-US' || locale === 'cimode' || translationStatus.locale !== locale
      ? 'unsupported'
      : translationStatus.value

  useEffect(() => {
    if (locale !== 'cimode') previousLocale.current = locale
  }, [locale])

  useEffect(() => {
    let active = true
    if (locale === 'en-US' || locale === 'cimode') return

    i18n.getMachineTranslationStatus().then(next => {
      if (active) setTranslationStatus({ locale, value: next })
    })
    return () => {
      active = false
    }
  }, [i18n, locale])

  const machineTextValue = t(machineTextKey, machineText, {
    autoTranslate: true,
    speechable: true,
  })
  const literalTextValue = t(literalTextKey, literalText, {
    autoTranslate: false,
    speechable: false,
  })

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1.5">
          <IconRobot size={18} className="text-violet-400" />
          <h2 className="text-base font-bold text-ink-50">{t('sections.native.title')}</h2>
        </div>
        <p className="text-xs text-ink-500 leading-relaxed">{t('sections.native.desc')}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t('nativeDemo.browser.title')} accent="sky" badge={t('nativeDemo.browser.badge')}>
          <TestItem
            label={t('nativeDemo.browser.detectedLocale')}
            value={detectedLocale ?? t('nativeDemo.browser.noLocale')}
            status={detectedLocale ? 'success' : 'warning'}
          />
          <TestItem
            label={t('nativeDemo.browser.candidates')}
            value={detectedLocales.join(' → ') || t('nativeDemo.browser.noCandidates')}
            status="info"
          />
          <p className="mt-4 text-xs leading-relaxed text-ink-400">
            {t('nativeDemo.browser.try')}{' '}
            <a className="text-sky-300 underline" href="?lng=it">?lng=it</a>{' '}
            {t('nativeDemo.browser.or')}{' '}
            <a className="text-sky-300 underline" href="?lng=es-MX">?lng=es-MX</a>{' '}
            {t('nativeDemo.browser.andReload')} {t('nativeDemo.browser.priority')}
          </p>
          <CodeSnippet lines={[
            { text: "new BrowserLanguageDetector()", color: 'yellow' },
            { text: "plugins: [browserLanguageDetector]", color: 'green' },
          ]} />
        </Card>

        <Card title={t('nativeDemo.translation.title')} accent="violet" badge={t('nativeDemo.translation.badge')}>
          <TestItem
            label={t('nativeDemo.translation.modelStatus', { locale })}
            value={
              locale === 'en-US'
                ? t('nativeDemo.translation.sourceLocale')
                : locale === 'cimode'
                  ? t('nativeDemo.translation.keyMode')
                  : t(STATUS_LABEL_KEYS[status])
            }
            status={
              locale === 'en-US' || status === 'available'
                ? 'success'
                : status === 'unsupported' || status === 'unavailable'
                  ? 'warning'
                  : 'info'
            }
          />
          <TestItem
            label="autoTranslate: true"
            value={machineTextValue}
            status={i18n.isMachineTranslated(machineTextKey) ? 'success' : 'neutral'}
            note={i18n.isMachineTranslated(machineTextKey)
              ? t('nativeDemo.translation.translated')
              : t('nativeDemo.translation.pending')}
          />
          <TestItem
            label="autoTranslate: false"
            value={literalTextValue}
            status="neutral"
            note={t('nativeDemo.translation.optOut')}
          />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {locale !== 'en-US' && locale !== 'cimode' && (
              <TranslationPackButton
                label={t('nativeDemo.translation.enable')}
                className="rounded-lg border border-violet-400/30 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/20"
              />
            )}
            <span className="text-[11px] text-ink-500">
              {t('nativeDemo.translation.downloadHint')}
            </span>
          </div>
          <CodeSnippet lines={[
            { text: "machineTranslator: new ChromeTranslator()", color: 'yellow' },
            { text: "t(key, defaultText, { autoTranslate: true })", color: 'green' },
          ]} />
        </Card>

        <Card title={t('nativeDemo.speech.title')} accent="amber" badge={t('nativeDemo.speech.badge')}>
          <TestItem
            label={t('nativeDemo.speech.capability')}
            value={capabilities.speech
              ? t('nativeDemo.speech.available')
              : t('nativeDemo.speech.unavailable')}
            status={capabilities.speech ? 'success' : 'warning'}
          />
          <p className="mt-3 text-xs leading-relaxed text-ink-400">
            {t('nativeDemo.speech.descriptionStart')}{' '}
            <code className="text-amber-300">speechable</code>.
            {' '}{t('nativeDemo.speech.descriptionEnd')}
          </p>
          <div className="mt-4">
            <SpeakButton
              i18nKey={machineTextKey}
              defaultText={machineText}
              label={t('nativeDemo.speech.listen')}
              className="inline-flex items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
            >
              <IconVolume size={15} />
              {t('nativeDemo.speech.listen')}
            </SpeakButton>
          </div>
          <CodeSnippet lines={[
            { text: "t(key, text, { speechable: true })", color: 'yellow' },
            { text: '<SpeakButton i18nKey={key} />', color: 'green' },
          ]} />
        </Card>

        <Card title={t('nativeDemo.cimode.title')} accent="jade" badge={t('nativeDemo.cimode.badge')}>
          <p className="text-xs leading-relaxed text-ink-400">
            {t('nativeDemo.cimode.descriptionStart')}{' '}
            <code className="text-jade-300">cimode</code>{' '}
            {t('nativeDemo.cimode.descriptionEnd')}
          </p>
          <TestItem
            label={t('nativeDemo.cimode.currentTitle')}
            value={t('page.title')}
            status={locale === 'cimode' ? 'info' : 'neutral'}
            code
          />
          <button
            type="button"
            aria-pressed={locale === 'cimode'}
            onClick={() => void setLocale(locale === 'cimode' ? previousLocale.current : 'cimode')}
            className="mt-4 rounded-lg border border-jade-400/30 bg-jade-500/10 px-3 py-2 text-xs font-semibold text-jade-200 hover:bg-jade-500/20"
          >
            {locale === 'cimode'
              ? t('nativeDemo.cimode.exit')
              : t('nativeDemo.cimode.preview')}
          </button>
          <CodeSnippet lines={[
            { text: "await setLocale('cimode')", color: 'yellow' },
            { text: "// t('showcase:page.title') → 'page.title'", color: 'green' },
          ]} />
        </Card>

        <Card title={t('nativeDemo.perText.title')} accent="rose" badge={t('nativeDemo.perText.badge')}>
          <div className="flex items-center gap-2 text-sm text-ink-200">
            <IconLanguage size={17} className="text-rose-300" />
            <span>{t('nativeDemo.perText.refresh')}</span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm text-ink-200">
            <IconBraces size={17} className="text-rose-300" />
            <span>{t('nativeDemo.perText.override')}</span>
          </div>
          <CodeSnippet lines={[
            { text: "autoTranslate: false // keep this text as written", color: 'yellow' },
            { text: "speechable: true     // allow this text to be spoken", color: 'green' },
          ]} />
        </Card>
      </div>
    </div>
  )
}
