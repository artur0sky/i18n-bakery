import { useState } from 'react'
import { useTranslation } from '@i18n-bakery/react'
import { IconCheck, IconCopy } from '@tabler/icons-react'
import { Button } from '../atoms/Button'

const command = 'pnpm add @i18n-bakery/core @i18n-bakery/react'

export function InstallCommand() {
  const { t } = useTranslation('home')
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')

  async function copyCommand() {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard API is unavailable')
      await navigator.clipboard.writeText(command)
      setStatus('copied')
    } catch (error) {
      console.error('Could not copy the install command', error)
      setStatus('error')
    }
  }

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-surface-1 p-2 pl-4">
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-ink-200">
          <span aria-hidden="true" className="mr-2 text-amber-400">$</span>{command}
        </code>
        <Button variant="ghost" size="sm" onClick={copyCommand} aria-label={t('landing.copy')}>
          {status === 'copied' ? <IconCheck aria-hidden="true" size={16} /> : <IconCopy aria-hidden="true" size={16} />}
        </Button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-xs text-ink-300">
        {status === 'copied' ? t('landing.copied') : status === 'error' ? t('landing.copyError') : ''}
      </p>
    </div>
  )
}
