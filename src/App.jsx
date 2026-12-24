import React, { useState } from 'react';
import { Search, Sparkles, X } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { CATEGORIES } from './data/products';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartView } from './components/CartView';
import { FavoritesView } from './components/FavoritesView';
import { CameraLoginPanel } from './components/CameraLoginPanel';
import { GestureControlBar } from './components/GestureControlBar';

function ShopAppContent() {
  const {
    filteredProducts,
    favorites,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedProduct,
    detailProduct,
    setDetailProduct,
    addToCart,
    toggleFavorite,
    toast,
  } = useStore();

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [gestureActive, setGestureActive] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-brand-navy overflow-x-hidden">
      <Navbar
        onOpenLogin={() => setLoginModalOpen(true)}
        gestureActive={gestureActive}
      />

      <main className="flex-1 w-full min-w-0 max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-6">
        {activeTab === 'catalog' && (
          <>
            {/* Katta banner */}
            <section className="rounded-2xl bg-gradient-to-r from-brand-mint via-teal-50 to-white border border-teal-100 p-4 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-brand-teal text-xs font-bold border border-teal-100 mb-3">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>nF-2803 • Smart E-Commerce</span>
                </span>
                <h1 className="text-xl sm:text-3xl font-extrabold text-brand-navy leading-tight break-words">
                  Kelajak magaziniga xush kelibsiz!
                </h1>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                  Texnika va aksessuarlar — kamera va qo‘l ishoralari bilan qulay xarid.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setLoginModalOpen(true)}
                className="self-start md:self-auto px-5 py-3 rounded-xl bg-brand-teal hover:bg-brand-tealHover text-white font-semibold text-sm transition shrink-0"
              >
                Kamerali kirish
              </button>
            </section>

            {/* Qidiruv va kategoriyalar */}
            <section className="space-y-3">
              <div className="relative">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Mahsulot qidirish..."
                  aria-label="Mahsulot qidirish"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm text-brand-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-teal shadow-sm"
                />
              </div>

              <div className="flex items-center flex-wrap gap-2">
                {CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                        isActive
                          ? 'bg-brand-navy text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Qo'l bilan boshqarish paneli */}
            <GestureControlBar
              onOpenLogin={() => setLoginModalOpen(true)}
              onActiveChange={setGestureActive}
            />

            {/* Mahsulotlar panjarasi */}
            <section aria-label="Mahsulotlar katalogi">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg sm:text-xl font-extrabold text-brand-navy">
                  Mahsulotlar ({filteredProducts.length})
                </h2>
                {selectedProduct && (
                  <p className="text-xs text-slate-500 hidden sm:block">
                    Tanlangan: <span className="font-semibold text-brand-teal">{selectedProduct.name}</span>
                  </p>
                )}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
                  <p className="text-base font-bold text-brand-navy">
                    So‘rovingiz bo‘yicha mahsulot topilmadi
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('Barchasi');
                    }}
                    className="mt-3 px-4 py-2 rounded-xl bg-brand-teal text-white text-sm font-semibold"
                  >
                    Filtrni tozalash
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isFavorite={favorites.includes(product.id)}
                      isSelected={selectedProduct?.id === product.id}
                      onToggleFavorite={toggleFavorite}
                      onAddToCart={addToCart}
                      onOpenDetail={setDetailProduct}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === 'cart' && <CartView />}
        {activeTab === 'favorites' && <FavoritesView />}

        {activeTab === 'profile' && (
          <section className="max-w-5xl mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-brand-navy">Profil va Kamerali Kirish</h2>
                <p className="text-sm text-slate-600">
                  Demo profil faqat brauzer localStorage xotirasida saqlanadi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('catalog')}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-brand-navy hover:bg-slate-100"
              >
                Katalogga qaytish
              </button>
            </div>
            <CameraLoginPanel />
          </section>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-4 text-center text-xs text-slate-500">
        FACE SHOP • Demo loyiha (real pul va biometrik ma’lumotlar saqlanmaydi)
      </footer>

      {/* Mahsulot tafsilotlari modali */}
      <ProductDetailModal
        product={detailProduct}
        isFavorite={detailProduct ? favorites.includes(detailProduct.id) : false}
        onClose={() => setDetailProduct(null)}
        onToggleFavorite={toggleFavorite}
        onAddToCart={addToCart}
      />

      {/* Kamerali kirish modali */}
      {loginModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Kamerali kirish oynasi"
        >
          <div className="relative w-full max-w-4xl bg-slate-50 rounded-2xl shadow-2xl border border-slate-200 p-4 sm:p-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-brand-navy">
                Kamerali Demo Kirish
              </h2>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                aria-label="Kirish oynasini yopish"
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <CameraLoginPanel
              isModal
              onSuccess={() => setLoginModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Bildirishnoma (Toast) */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 max-w-xs rounded-xl bg-brand-navy text-white px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-lg border border-slate-700"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <ShopAppContent />
    </StoreProvider>
  );
}
