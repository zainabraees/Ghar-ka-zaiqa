import { useState } from 'react';
import { Globe, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext.tsx';
import { t } from '../i18n/translations.ts';

export function Navbar() {
  const {
    lang,
    setLang,
    route,
    navigate,
    user,
    cart,
    setCartOpen,
    setAuthModalOpen,
  } = useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = cart.reduce((s, item) => s + item.quantity, 0);

  const navItems: Array<{ label: string; active: boolean; onClick: () => void }> = [
    { label: t(lang, 'navHome'), active: route.page === 'home', onClick: () => navigate({ page: 'home' }) },
    { label: t(lang, 'navChefs'), active: route.page === 'explore', onClick: () => navigate({ page: 'explore' }) },
    { label: t(lang, 'navCities'), active: route.page === 'cities' || route.page === 'city', onClick: () => navigate({ page: 'cities' }) },
    { label: t(lang, 'navCultures'), active: route.page === 'cultures' || route.page === 'culture', onClick: () => navigate({ page: 'cultures' }) },
    { label: t(lang, 'navPackages'), active: route.page === 'packages', onClick: () => navigate({ page: 'packages' }) },
    { label: t(lang, 'navAbout'), active: route.page === 'about', onClick: () => navigate({ page: 'about' }) },
    { label: t(lang, 'navContact'), active: route.page === 'contact', onClick: () => navigate({ page: 'contact' }) },
  ];

  const handleAccountClick = () => {
    if (!user) {
      setAuthModalOpen(true);
    } else if (user.role === 'admin') {
      navigate({ page: 'admin' });
    } else if (user.role === 'chef') {
      navigate({ page: 'chef-studio' });
    } else {
      navigate({ page: 'account' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="flex items-center gap-2.5 text-stone-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-md"
        >
          <span className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-display font-bold text-base">
            {lang === 'ur' ? 'غ' : 'G'}
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            {t(lang, 'brandName')}
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-stone-600">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                item.active
                  ? 'text-emerald-800 font-semibold border-b-2 border-emerald-700'
                  : 'hover:text-stone-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:text-emerald-800 border border-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Switch Language / زبان تبدیل کریں"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'اردو' : 'English'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:text-stone-900 border border-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={t(lang, 'cartTitle')}
          >
            <ShoppingBag className="w-4 h-4 text-orange-600" />
            <span className="tabular-nums font-semibold">{cartCount}</span>
          </button>

          <button
            type="button"
            onClick={handleAccountClick}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 hover:text-stone-900 border border-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <User className="w-3.5 h-3.5" />
            <span>
              {!user
                ? t(lang, 'navLogin')
                : user.role === 'admin'
                ? t(lang, 'navAdmin')
                : user.role === 'chef'
                ? t(lang, 'navChefStudio')
                : t(lang, 'navAccount')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate({ page: 'join-chef' })}
            className="hidden md:inline-flex items-center px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'joinAsChef')}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="xl:hidden p-2 text-stone-700 hover:bg-stone-100 rounded-lg cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="xl:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  item.onClick();
                  setMobileOpen(false);
                }}
                className={`text-start px-3 py-2.5 rounded-lg text-sm font-medium ${
                  item.active ? 'bg-emerald-50 text-emerald-800' : 'text-stone-700 hover:bg-stone-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="pt-2 border-t border-stone-100 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                handleAccountClick();
                setMobileOpen(false);
              }}
              className="flex-1 px-3 py-2.5 text-sm font-medium border border-stone-200 rounded-lg text-stone-800"
            >
              {!user ? t(lang, 'navLogin') : user.name}
            </button>
            <button
              type="button"
              onClick={() => {
                navigate({ page: 'join-chef' });
                setMobileOpen(false);
              }}
              className="flex-1 px-3 py-2.5 text-sm font-semibold bg-emerald-700 text-white rounded-lg"
            >
              {t(lang, 'joinAsChef')}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
