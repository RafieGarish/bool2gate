"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAppearance } from "./appearance";
import { Disclosure } from "./disclosure";
import { Icon } from "./icon";

export function AppHeader({ current, action }: { current: "workspace" | "guide"; action?: ReactNode }) {
  const { t, language, setLanguage, isDark, toggleTheme } = useAppearance();
  const themeLabel = isDark ? t.light : t.dark;
  const brand = <><span className="brand-icon"><Icon name="brand" /></span><span>Logic Gates <b>Maker</b></span></>;

  return (
    <>
      <a className="skip-link" href="#main-content">{t.skip}</a>
      <header className="app-header">
        <div className="page-width header-inner">
          {current === "workspace" ? <div className="brand">{brand}</div> : <Link href="/" className="brand">{brand}</Link>}
          <nav className="main-nav" aria-label={language === "id" ? "Navigasi utama" : "Main navigation"}>
            {current === "workspace" ? <span aria-current="page" className="nav-current"><Icon name="terminal" />{t.workspace}</span>
              : <Link href="/"><Icon name="terminal" />{t.workspace}</Link>}
            {current === "guide" ? <span aria-current="page" className="nav-current"><Icon name="book" />{t.guide}</span>
              : <Link href="/panduan"><Icon name="book" />{t.guide}</Link>}
          </nav>
          <div className="header-actions">
            <Disclosure label={t.language} buttonClass="button header-language" panelClass="language-popover"
              trigger={<><Icon name="globe" /><span>{language.toUpperCase()}</span><Icon name="chevron" className="chevron" /></>}>
              {(close) => (["id", "en"] as const).map((code) => (
                <button type="button" key={code} className="menu-choice" lang={code} aria-pressed={language === code}
                  onClick={() => { setLanguage(code); close(); }}>
                  {code === "id" ? "Indonesia" : "English"}{language === code && <Icon name="check" />}
                </button>
              ))}
            </Disclosure>
            <button type="button" onClick={toggleTheme} className="button icon-button theme-button" aria-label={themeLabel} title={themeLabel}>
              <Icon name={isDark ? "sun" : "moon"} />
            </button>
            {action}
          </div>
        </div>
      </header>
    </>
  );
}
