import React from 'react';
import { Heart, ShoppingBag, User, Store, Hand } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Navbar({ onOpenLogin, gestureActive }) {
  const { activeTab, setActiveTab, cartCount, favorites, currentUser } = useStore();

  const navItems = [
    { id: 'catalog', label: 'Katalog', icon: Store },
    { id: 'favorites', label: 'Sevimlilar', icon: Heart, badge: favorites.length },
    { id: 'cart', label: 'Savat', icon: ShoppingBag, badge: cartCount },
    { id: 'profile', label: 'Profil', icon: User },
  ];

  return (
    <header className="sticky top-0 z-30 bg-brand-navy text-white shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('catalog')}
          className="flex items-center gap-2 text-left focus:outline-none"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-teal font-bold text-sm">
            FS
          </span>
          <div>
            <span className="font-bold tracking-wide text-base sm:text-lg block leading-none">
              FACE SHOP
            </span>
            {currentUser ? (
              <span className="text-[11px] text-teal-300 block mt-0.5 truncate max-w-[160px]">
                Xush kelibsiz, {currentUser.name}!
              </span>
            ) : (
              <span className="text-[11px] text-slate-300 block mt-0.5">
                Aqlli internet magazin
              </span>
            )}
          </div>
        </button>

        <nav className="flex items-center gap-1 sm:gap-2 flex-wrap min-w-0" aria-label="Asosiy menyu">
          {navItems.map(({ id, label, icon: Icon, badge }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-teal text-white'
                    : 'text-slate-200 hover:bg-brand-navyLight hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>{label}</span>
                {typeof badge === 'number' && badge > 0 && (
                  <span
                    data-testid={`badge-${id}`}
                    className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-white text-brand-navy text-[11px] font-bold"
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenLogin}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/20 text-teal-200 transition"
            title="Kamerali demo kirish"
          >
            <Hand className={`w-4 h-4 ${gestureActive ? 'text-emerald-400' : ''}`} />
            <span>Kirish</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
