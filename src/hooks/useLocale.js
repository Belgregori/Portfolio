import { useEffect, useState } from 'react'
import { content } from '../data/content'

const STORAGE_KEY = 'rg-locale'

function readLocale() {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'en' || stored === 'es') return stored
  return 'es'
}

export function useLocale() {
  const [locale, setLocale] = useState(readLocale)

  useEffect(() => {
    document.documentElement.lang = locale
    localStorage.setItem(STORAGE_KEY, locale)
  }, [locale])

  return { locale, setLocale, t: content[locale] }
}
