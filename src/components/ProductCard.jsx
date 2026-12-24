import React from 'react';
import { Heart, ShoppingCart, Eye } from 'lucide-react';
import { formatPrice } from '../data/products';
import { ProductIllustration } from './ProductIllustration';

export function ProductCard({
  product,
  isFavorite,
  isSelected,
  onToggleFavorite,
  onAddToCart,
  onOpenDetail,
}) {
  return (
    <article
      data-testid={`product-card-${product.id}`}
      className={`group flex flex-col justify-between bg-white rounded-2xl p-4 border transition-all duration-200 ${
        isSelected
          ? 'border-brand-teal ring-2 ring-brand-teal/30 shadow-lg'
          : 'border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300'
      }`}
    >
      <div>
        <div className="relative mb-3">
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="block w-full aspect-[5/4] overflow-hidden rounded-xl bg-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-teal"
            aria-label={`${product.name} tafsilotlari`}
          >
            <ProductIllustration
              type={product.svgType}
              accent={product.accent}
              className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
            />
          </button>

          <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-white/90 text-brand-navy text-[11px] font-semibold border border-slate-200">
            {isSelected ? 'Tanlangan' : product.badge}
          </span>

          <button
            type="button"
            onClick={() => onToggleFavorite(product.id)}
            aria-label={isFavorite ? 'Sevimlilardan olish' : 'Sevimlilarga qo‘shish'}
            className={`absolute top-2 right-2 p-2 rounded-full border transition ${
              isFavorite
                ? 'bg-rose-50 border-rose-200 text-rose-500'
                : 'bg-white/90 border-slate-200 text-slate-500 hover:text-rose-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
          </button>
        </div>

        <p className="text-xs font-medium text-brand-teal mb-1">{product.category}</p>

        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="text-left w-full group/title"
        >
          <h3 className="font-bold text-brand-navy text-base leading-snug group-hover/title:text-brand-teal transition line-clamp-1">
            {product.name}
          </h3>
        </button>

        <p className="mt-1 text-lg font-extrabold text-brand-navy">
          {formatPrice(product.price)}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onAddToCart(product)}
          className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-brand-teal hover:bg-brand-tealHover text-white text-sm font-semibold transition"
        >
          <ShoppingCart className="w-4 h-4 shrink-0" />
          <span>Savatga qo‘shish</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-brand-navy transition"
          title="Tafsilotlar"
          aria-label={`${product.name} batafsil`}
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
}
