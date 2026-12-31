import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { User } from 'lucide-react'
import { useLanguage } from '../i18n/useLanguage'
import { stripLocalePrefix } from '../i18n/locale'
import { useLocalePath } from '../i18n/useLocalePath'
import { BrandLogo } from './BrandLogo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { LocaleLink } from './LocaleLink'

export function Header() {
  const location = useLocation()
  const localePath = useLocalePath()
  const { t } = useLanguage()
  const isHome = stripLocalePrefix(location.pathname) === '/'
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const overlay = isHome && !scrolled && !open

  const navItems = [
    { label: t('navWhy'), to: '/#por-que-livora' },
    { label: t('navColonias'), to: '/#colonias' },
    { label: t('navHow'), to: '/#como-funciona' },
    { label: t('navFaq'), to: '/#preguntas' },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const closeMenu = () => setOpen(false)
  const loginClass = overlay
    ? 'text-white/85 hover:text-white'
    : 'text-muted hover:text-ink'

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition ${
        overlay ? 'bg-transparent text-white' : 'border-b border-line bg-paper/95 text-ink backdrop-blur'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
        <LocaleLink
          to="/"
          onClick={closeMenu}
          className="shrink-0 whitespace-nowrap font-display text-[1.2rem] leading-none tracking-tight sm:text-[1.55rem] lg:text-[1.7rem]"
        >
          <BrandLogo imageClassName={`h-8 w-auto max-w-[180px] object-contain ${overlay ? 'brightness-0 invert' : ''}`} />
        </LocaleLink>

        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.to}
              href={localePath(item.to)}
              className={`text-sm ${overlay ? 'text-white/85 hover:text-white' : 'text-muted hover:text-ink'}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher overlay={overlay} />
          <NavLink
            to={localePath('/agendar')}
            className={`text-sm ${overlay ? 'text-white/85 hover:text-white' : 'text-muted hover:text-ink'}`}
          >
            {t('scheduleVisit')}
          </NavLink>
          <NavLink
            to="/admin"
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm transition ${loginClass} ${
              overlay ? 'hover:bg-white/10' : 'hover:bg-stone'
            }`}
          >
            <User aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            {t('signIn')}
          </NavLink>
          <LocaleLink
            to="/hogares"
            className={`px-4 py-2.5 text-sm ${
              overlay ? 'bg-white text-ink' : 'bg-ink text-paper'
            }`}
          >
            {t('viewHomes')}
          </LocaleLink>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher overlay={overlay} />
          <LocaleLink
            to="/hogares"
            onClick={closeMenu}
            className={`hidden px-3 py-2 text-sm sm:inline-flex ${overlay ? 'bg-white text-ink' : 'bg-ink text-paper'}`}
          >
            {t('viewHomes')}
          </LocaleLink>
          <button
            type="button"
            className={`border px-3 py-2 text-sm ${overlay ? 'border-white/40' : 'border-line'}`}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {t('menu')}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-line bg-paper px-5 py-5 text-ink lg:hidden">
          <div className="flex flex-col gap-4">
            {navItems.map((item) => (
              <a key={item.to} href={localePath(item.to)} className="text-base" onClick={closeMenu}>
                {item.label}
              </a>
            ))}
            <LocaleLink to="/hogares" className="text-base" onClick={closeMenu}>
              {t('viewHomes')}
            </LocaleLink>
            <LocaleLink to="/agendar" className="text-base" onClick={closeMenu}>
              {t('scheduleVisit')}
            </LocaleLink>
            <NavLink
              to="/admin"
              onClick={closeMenu}
              className="inline-flex items-center gap-2 text-base text-ink"
            >
              <User aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              {t('signIn')}
            </NavLink>
          </div>
        </div>
      ) : null}
    </header>
  )
}
