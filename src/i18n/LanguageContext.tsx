import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type PortfolioLang = 'en' | 'bn'

const STORAGE_KEY = 'portfolio_lang'

type LanguageContextValue = {
  lang: PortfolioLang
  isBn: boolean
  setLang: (next: PortfolioLang) => void
  toggleLang: () => void
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  isBn: false,
  setLang: () => undefined,
  toggleLang: () => undefined,
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<PortfolioLang>(() => {
    if (typeof window === 'undefined') return 'en'
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      return saved === 'bn' ? 'bn' : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'bn' ? 'bn' : 'en'
      return () => {
        document.documentElement.lang = 'en'
      }
    }
  }, [lang])

  const setLang = (next: PortfolioLang) => setLangState(next)
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'bn' : 'en'))

  return (
    <LanguageContext.Provider value={{ lang, isBn: lang === 'bn', setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext)
}
