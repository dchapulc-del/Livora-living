import { useState } from 'react'
import type { FaqItem } from '../data/content'
import { faqs as defaultFaqs } from '../data/content'
import { useLanguage } from '../i18n/useLanguage'

export function FaqAccordion({ items = defaultFaqs }: { items?: FaqItem[] }) {
  const { t } = useLanguage()
  const [open, setOpen] = useState<number | null>(0)

  if (items.length === 0) {
    return <p className="text-sm text-muted">{t('faqEmpty')}</p>
  }

  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item, index) => {
        const isOpen = open === index
        return (
          <div key={item.question}>
            <button
              type="button"
              className="flex w-full items-start justify-between gap-6 py-5 text-left"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : index)}
            >
              <span className="font-display text-lg leading-snug text-ink md:text-xl">{item.question}</span>
              <span className="mt-1 text-xl leading-none text-muted">{isOpen ? '–' : '+'}</span>
            </button>
            {isOpen ? (
              <p className="max-w-3xl pb-6 text-[15px] leading-7 text-muted">{item.answer}</p>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
