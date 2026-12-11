import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Truck } from 'lucide-react';
import { formatPKR, getDiscountPercent } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import ProductVisual from './ProductVisual';

export default function ProductCard({ product, flashMode = false }) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const isWishlisted = wishlist.includes(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const primaryColor = product.colors?.[0]?.hex || '#F85606';

  const stockRatio =
    flashMode && product.flashStockTotal
      ? Math.max(8, Math.round((product.flashStockLeft / product.flashStockTotal) * 100))
      : 0;

  return (
    <div className="group bg-white rounded-md border border-transparent hover:border-orange-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-all duration-200 flex flex-col overflow-hidden relative">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white/90 shadow-sm flex items-center justify-center hover:scale-110 transition-transform"
      >
        <Heart
          className={`w-4 h-4 ${isWishlisted ? 'fill-[#F85606] text-[#F85606]' : 'text-gray-400'}`}
        />
      </button>

      <Link to={`/product/${product.id}`} className="block relative aspect-square overflow-hidden bg-gray-50">
        <ProductVisual
          visual={product.visual}
          color={primaryColor}
          className="w-full h-full group-hover:scale-105 transition-transform duration-300"
        />

        {product.seller?.isMall && (
          <span className="absolute top-2 left-2 bg-[#D0011B] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-sm tracking-wide">
            Mall
          </span>
        )}

        {product.freeShipping && (
          <span className="absolute bottom-2 left-2 bg-emerald-600/95 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-sm flex items-center gap-1">
            <Truck className="w-3 h-3" /> Free Delivery
          </span>
        )}
      </Link>

      <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
        <div>
          <Link
            to={`/product/${product.id}`}
            className="text-[13px] leading-[1.35] text-[#212121] font-normal line-clamp-2 hover:text-[#F85606] transition-colors min-h-[35px]"
          >
            {product.title}
          </Link>

          <div className="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[16px] font-bold text-[#F85606]">
              {formatPKR(product.price)}
            </span>
          </div>

          {discount > 0 && (
            <div className="flex items-center gap-1.5 text-[11px] mt-0.5">
              <span className="text-[#9E9E9E] line-through">
                {formatPKR(product.originalPrice)}
              </span>
              <span className="text-[#212121] font-semibold bg-orange-50 px-1 rounded">
                -{discount}%
              </span>
            </div>
          )}
        </div>

        {flashMode && product.flashStockTotal ? (
          <div className="mt-1">
            <div className="w-full h-2.5 bg-orange-100 rounded-full overflow-hidden relative">
              <div
                className="h-full bg-gradient-to-r from-[#F85606] to-[#FF8A00] rounded-full"
                style={{ width: `${100 - stockRatio}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-1 text-[10px] font-semibold">
              <span className="text-[#F85606]">
                {product.flashStockLeft <= 8 ? `Only ${product.flashStockLeft} left` : `${product.flashStockLeft} left`}
              </span>
              <button
                type="button"
                onClick={() => addToCart(product)}
                className="text-[#F85606] hover:underline flex items-center gap-0.5"
              >
                <ShoppingCart className="w-3 h-3" /> Add
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between mt-1 pt-1 border-t border-gray-50">
            <div className="flex items-center gap-1 text-[11px] text-[#757575]">
              <div className="flex items-center text-amber-400">
                <Star className="w-3 h-3 fill-amber-400" />
              </div>
              <span className="font-medium text-[#212121]">{product.rating}</span>
              <span>({product.reviewCount})</span>
            </div>
            <button
              type="button"
              onClick={() => addToCart(product)}
              title="Quick Add to Cart"
              className="p-1.5 rounded bg-orange-50 text-[#F85606] hover:bg-[#F85606] hover:text-white transition-colors"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
