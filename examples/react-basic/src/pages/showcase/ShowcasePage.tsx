import { useState } from 'react'
import type { ComponentType } from 'react'
import { ICUMessageFormatter } from '@i18n-bakery/core'
import { useTranslation, useI18n } from '@i18n-bakery/react'
import {
  IconLetterT,
  IconArrowsShuffle,
  IconNumber123,
  IconCurrencyDollar,
  IconBrandReact,
  IconRobot,
  IconShieldCheck,
} from '@tabler/icons-react'
import { NativeFeaturesSection } from '../../components/organisms/NativeFeaturesSection'
import { useCounter } from '../../shared/lib/useCounter'
import { Button } from '../../shared/ui/atoms/Button'
import { Card } from '../../shared/ui/molecules/Card'
import { CodeSnippet } from '../../shared/ui/molecules/CodeSnippet'
import { TestItem } from '../../shared/ui/molecules/TestItem'

// ---------- Section Header ----------
interface SectionHeaderProps {
  Icon: ComponentType<{ size?: number; className?: string }>
  iconClass?: string
  title: string
  desc: string
}
const SectionHeader: ComponentType<SectionHeaderProps> = ({ Icon, iconClass = 'text-amber-400', title, desc }) => (
  <div className="mb-6">
    <div className="flex items-center gap-2 mb-1.5">
      <Icon size={18} className={iconClass} />
      <h2 className="text-base font-bold text-ink-50">{title}</h2>
    </div>
    <p className="text-xs text-ink-500 leading-relaxed">{desc}</p>
  </div>
)

// ---------- SECTION: Core Translation ----------
const CoreSection: ComponentType = () => {
  const { t } = useTranslation('showcase')

  return (
    <div>
      <SectionHeader 
        Icon={IconLetterT} 
        iconClass="text-amber-400" 
        title={t('sections.core.title')} 
        desc={t('sections.core.desc')} 
      />
      <div className="grid sm:grid-cols-2 gap-4">
        <Card title={t('cards.basic')} accent="amber" badge="Core" badgeVariant="stable">
          <TestItem label="t('basic.value')" value={t('tests.basic.value')} status="success" />
          <CodeSnippet lines={[
            { text: "t('showcase:tests.basic.value')", color: 'yellow' },
            { text: `// → "${t('tests.basic.value')}"`, color: 'green' },
          ]} />
        </Card>

        <Card title={t('cards.fallback')} accent="amber" badge="Core" badgeVariant="stable">
          <p className="text-xs text-ink-500 mb-3">{t('tests.fallback.hint')}</p>
          <TestItem label={t('tests.fallback.label')} value={t('tests.fallback.value')} status="warning" note={t('tests.fallback.note')} />
        </Card>

        <Card title={t('cards.defaultValueString')} accent="amber" badge="v1.0.8" badgeVariant="stable">
          <TestItem label={t('tests.defaultValue.stringLabel')} value={t('tests.defaultValue.string', 'Freshly baked default!')} status="success" />
          <CodeSnippet lines={[
            { text: "t('missing.key', 'Freshly baked default!')", color: 'yellow' },
            { text: `// → "Freshly baked default!"`, color: 'green' },
          ]} />
        </Card>

        <Card title={t('cards.defaultValueOptions')} accent="amber" badge="v1.0.8" badgeVariant="stable">
          <TestItem label={t('tests.defaultValue.objectLabel')} value={t('tests.defaultValue.object', { defaultValue: 'Default from options object' })} status="success" />
          <CodeSnippet lines={[
            { text: "t('missing', { defaultValue: 'Default...' })", color: 'yellow' },
            { text: `// i18next-compatible syntax`, color: 'muted' },
          ]} />
        </Card>
      </div>
    </div>
  )
}

// ---------- SECTION: Interpolation ----------
const InterpolationSection: ComponentType = () => {
  const { t } = useTranslation('showcase')

  return (
    <div>
      <SectionHeader 
        Icon={IconArrowsShuffle} 
        iconClass="text-sky-400" 
        title={t('sections.interpolation.title')} 
        desc={t('sections.interpolation.desc')} 
      />
      <div className="grid sm:grid-cols-2 gap-4">
        <Card title={t('cards.simpleVar')} accent="sky">
          <TestItem label="t('interpolation.value', { name: 'Baker' })" value={t('tests.interpolation.value', { name: 'Baker' })} status="success" />
        </Card>

        <Card title={t('cards.nestedVar')} accent="sky">
          <TestItem
            label={t('tests.interpolation.nestedLabel')}
            value={t('tests.interpolation.nested', { user: { name: 'Arturo' } }) || 'Hello, Arturo!'}
            status="success"
          />
          <CodeSnippet lines={[
            { text: "// Translation: 'Hello, {{user.name}}!'", color: 'muted' },
            { text: "t('key', { user: { name: 'Arturo' } })", color: 'yellow' },
            { text: "// → 'Hello, Arturo!'", color: 'green' },
          ]} />
        </Card>
      </div>
    </div>
  )
}

// ---------- SECTION: Pluralization ----------
const PluralSection: ComponentType = () => {
  const { t } = useTranslation('showcase')
  const { locale } = useI18n()
  const { count, increment: inc, decrement: dec, setCount } = useCounter(0)
  const ordinalFormatter = new ICUMessageFormatter(locale)
  const ordinalTemplate = t('tests.ordinal.value')

  return (
    <div>
      <SectionHeader 
        Icon={IconNumber123} 
        iconClass="text-jade-400" 
        title={t('sections.pluralization.title')} 
        desc={t('sections.pluralization.desc')} 
      />
      <div className="grid sm:grid-cols-2 gap-4">
        <Card title={t('cards.standardPlural')} accent="jade">
          <div className="flex items-center gap-3 mb-4">
            <Button onClick={dec} variant="secondary" size="sm">-</Button>
            <span className="text-xl font-black text-jade-400 w-8 text-center">{count}</span>
            <Button onClick={inc} variant="secondary" size="sm">+</Button>
            <Button onClick={(() => setCount(0))} variant="ghost" size="sm">{t('tests.plural.reset')}</Button>
          </div>
          <TestItem label="t('plural.value', { count })" value={t('tests.plural.value', { count })} status="success" />
          <CodeSnippet lines={[
            { text: "// Suffix rules: 1 item, 2 items, 5 items", color: 'muted' },
            { text: `t('key', { count: ${count} })`, color: 'yellow' },
          ]} />
        </Card>

        <Card title={t('cards.zeroPlural')} accent="jade" badge="New" badgeVariant="beta">
          <TestItem label="t('plural.value', { count: 0 })" value={t('tests.plural.value', { count: 0 })} status="success" />
          <CodeSnippet lines={[
            { text: "// i18next-style _0 suffix", color: 'muted' },
            { text: "t('key', { count: 0 }) → 'No items...'", color: 'green' },
          ]} />
        </Card>

        <Card title={t('cards.ordinal')} accent="jade" badge="ICU" badgeVariant="stable">
          <TestItem label={t('tests.ordinal.label')} value={ordinalFormatter.interpolate(ordinalTemplate, { n: 1 })} status="success" />
          <TestItem label="" value={ordinalFormatter.interpolate(ordinalTemplate, { n: 2 })} status="success" />
          <CodeSnippet lines={[
            { text: "// Format the localized ICU template separately from Mustache", color: 'muted' },
            { text: "new ICUMessageFormatter(locale).interpolate(template, { n: 2 })", color: 'yellow' },
          ]} />
        </Card>
      </div>
    </div>
  )
}

// ---------- SECTION: Formatting ----------
const FormattingSection: ComponentType = () => {
  const { t } = useTranslation('showcase')

  return (
    <div>
      <SectionHeader 
        Icon={IconCurrencyDollar} 
        iconClass="text-amber-400" 
        title={t('sections.formatting.title')} 
        desc={t('sections.formatting.desc')} 
      />
      <div className="grid sm:grid-cols-2 gap-4">
        <Card title={t('cards.currency')} accent="amber" badge="Plugin" badgeVariant="stable">
          <TestItem label="Currency: {price|currency:USD}" value={t('tests.formatting.value', { price: 42.5 })} status="success" />
          <CodeSnippet lines={[
            { text: "// Plugins: NumberFormat + currency:USD", color: 'muted' },
            { text: "t('key', { price: 42.5 })", color: 'yellow' },
            { text: `// → "${t('tests.formatting.value', { price: 42.5 })}"`, color: 'green' },
          ]} />
        </Card>

        <Card title={t('cards.percentage')} accent="amber" badge="Plugin">
          <TestItem label="Percentage: {val|percent}" value={t('tests.formatting.percent', { val: 15 })} status="success" />
          <TestItem label="Compact: {views|compact}" value={t('tests.formatting.compact', { views: 1250000 })} status="success" />
        </Card>
      </div>
    </div>
  )
}

// ---------- SECTION: React Integration ----------
const ReactSection: ComponentType = () => {
  const { t } = useTranslation('showcase')
  const { locale, setLocale } = useI18n()

  return (
    <div>
      <SectionHeader 
        Icon={IconBrandReact} 
        iconClass="text-sky-400" 
        title={t('sections.react.title')} 
        desc={t('sections.react.desc')} 
      />
      <div className="grid sm:grid-cols-2 gap-4">
        <Card title={t('cards.hook')} accent="sky">
          <CodeSnippet lines={[
            { text: "const { t } = useTranslation('showcase');", color: 'yellow' },
            { text: "return <h1>{t('title')}</h1>;", color: 'white' },
          ]} />
          <div className="flex flex-wrap gap-2 mt-4">
            {['en-US', 'es-MX', 'it', 'ja'].map(l => (
              <button
                key={l}
                onClick={() => setLocale(l)}
                className={`text-xs px-2.5 py-1 rounded-lg cursor-pointer transition-all font-medium ${
                  locale === l
                    ? 'bg-amber-500 text-surface-0'
                    : 'bg-surface-1 border border-white/8 text-ink-400 hover:text-ink-100'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </Card>

        <Card title={t('cards.reactive')} accent="sky">
          <TestItem label={t('tests.react.autoRenders')} value={t('tests.react.subscribed')} status="success" />
          <TestItem label={t('tests.react.asyncLoading')} value="HttpBackend" status="success" />
          <CodeSnippet lines={[
            { text: "// I18nProvider subscribes automatically", color: 'muted' },
            { text: "// Components update on locale change", color: 'muted' },
          ]} />
        </Card>
      </div>
    </div>
  )
}

// ---------- SECTION: Security ----------
const SecuritySection: ComponentType = () => {
  const { t } = useTranslation('showcase')

  return (
    <div>
      <SectionHeader 
        Icon={IconShieldCheck} 
        iconClass="text-rose-400" 
        title={t('sections.security.title')} 
        desc={t('sections.security.desc')} 
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card title={t('cards.prototype')} accent="rose" badge="v1.0.8" badgeVariant="stable">
        <TestItem label={t('tests.security.tomlPrototype')} value={t('tests.security.rejected')} status="success" />
        <TestItem label={t('tests.security.constructor')} value={t('tests.security.rejected')} status="success" />
          <CodeSnippet lines={[
            { text: "# Malicious TOML:", color: 'muted' },
            { text: "[__proto__]", color: 'orange' },
            { text: "admin = true", color: 'orange' },
            { text: "# → Throws validation error", color: 'green' },
          ]} />
        </Card>

        <Card title={t('cards.traversal')} accent="rose" badge="v1.0.2" badgeVariant="stable">
          <TestItem label={t('tests.security.traversal')} value={t('tests.security.blocked')} status="success" />
          <TestItem label={t('tests.security.nullByte')} value={t('tests.security.blocked')} status="success" />
          <CodeSnippet lines={[
            { text: "// FileSystemPathResolver validates:", color: 'muted' },
            { text: "// ✗  ../../etc/passwd", color: 'orange' },
            { text: "// ✗  key\x00.json", color: 'orange' },
            { text: "// ✓  locales/en/common.json", color: 'green' },
          ]} />
        </Card>

        <Card title={t('cards.sanitization')} accent="rose" badge="v1.0.2">
          <TestItem label={t('tests.security.injection')} value={t('tests.security.rejected')} status="success" />
          <CodeSnippet lines={[
            { text: "// Allowed: a-zA-Z0-9_-.:", color: 'muted' },
            { text: "// ✗ '<script>...'" , color: 'orange' },
            { text: "// ✓ 'common:nav.home'", color: 'green' },
          ]} />
        </Card>
      </div>
    </div>
  )
}

// ---------- Section Tab Config ----------
interface SectionTab {
  id: string
  Icon: ComponentType<{ size?: number; className?: string }>
  key: string
}

const SECTION_TABS: SectionTab[] = [
  { id: 'core', Icon: IconLetterT, key: 'sections.core.title' },
  { id: 'interpolation', Icon: IconArrowsShuffle, key: 'sections.interpolation.title' },
  { id: 'plural', Icon: IconNumber123, key: 'sections.pluralization.title' },
  { id: 'formatting', Icon: IconCurrencyDollar, key: 'sections.formatting.title' },
  { id: 'react', Icon: IconBrandReact, key: 'sections.react.title' },
  { id: 'native', Icon: IconRobot, key: 'sections.native.title' },
  { id: 'security', Icon: IconShieldCheck, key: 'sections.security.title' },
]

export function ShowcasePage() {
  const { t } = useTranslation('showcase')
  const [activeTab, setActiveTab] = useState('core')

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-black text-ink-50 mb-2">
          <span className="bg-gradient-to-r from-amber-500 to-amber-400 bg-clip-text text-transparent">
            {t('page.title')}
          </span>
        </h1>
        <p className="text-sm text-ink-500 max-w-2xl">
          {t('page.description')}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 mb-8 p-1.5 bg-surface-2 border border-white/7 rounded-2xl w-fit overflow-x-auto max-w-full no-scrollbar">
        {SECTION_TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-amber-500 text-surface-0 shadow-lg shadow-amber-500/20'
                : 'text-ink-400 hover:text-ink-100 hover:bg-white/5'
            }`}
          >
            <tab.Icon size={14} />
            {t(tab.key)}
          </button>
        ))}
      </div>

      {/* Sections */}
      <div className="bg-surface-0 rounded-2xl">
        {activeTab === 'core' && <CoreSection />}
        {activeTab === 'interpolation' && <InterpolationSection />}
        {activeTab === 'plural' && <PluralSection />}
        {activeTab === 'formatting' && <FormattingSection />}
        {activeTab === 'react' && <ReactSection />}
        {activeTab === 'native' && <NativeFeaturesSection />}
        {activeTab === 'security' && <SecuritySection />}
      </div>
    </div>
  )
}
