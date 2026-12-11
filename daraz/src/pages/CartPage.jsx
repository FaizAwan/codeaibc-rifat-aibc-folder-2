import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { VOUCHERS, formatPKR } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { calculateOrderTotals } from '../utils/pricing';
import ProductVisual from '../components/ProductVisual';

export default function CartPage() {
  const {
    cart,
    updateCartQty,
    removeFromCart,
    toggleCartItem,
    toggleAllCart,
    toggleWishlist,
    wishlist,
    claimedVouchers,
  } = useStore();

  const [voucherInput, setVoucherInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const navigate = useNavigate();

  const selectedItems = useMemo(() => cart.filter((item) => item.selected), [cart]);
  const allSelected = cart.length > 0 && selectedItems.length === cart.length;

  const groupedBySeller = useMemo(() => {
    const map = {};
    for (const item of cart) {
      if (!map[item.sellerName]) map[item.sellerName] = [];
      map[item.sellerName].push(item);
    }
    return Object.entries(map);
  }, [cart]);

  const totals = useMemo(
    () => calculateOrderTotals(selectedItems, appliedCode),
    [selectedItems, appliedCode]
  );

  const handleApplyVoucher = (e) => {
    e.preventDefault();
    setAppliedCode(voucherInput.trim().toUpperCase());
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-16">
        <div className="bg-white rounded-md border border-gray-100 p-12 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-orange-50 text-[#F85606] flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h1 className="text-[18px] font-bold text-[#212121]">There are no items in this cart</h1>
          <p className="text-[13px] text-[#757575] mt-1 mb-6">
            Explore Flash Deals, DarazMall, and daily essentials to start shopping.
          </p>
          <Link
            to="/products"
            className="inline-block border-2 border-[#F85606] text-[#F85606] hover:bg-[#F85606] hover:text-white font-bold text-[13px] px-8 py-2.5 rounded-sm transition-colors"
          >
            CONTINUE SHOPPING
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-3 md:px-4 py-5">
      <h1 className="text-[18px] font-bold text-[#212121] mb-4">
        Shopping Cart ({cart.reduce((s, i) => s + i.quantity, 0)} items)
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Cart Items */}
        <div className="lg:col-span-8 space-y-3">
          {/* Select All Bar */}
          <div className="bg-white rounded-md border border-gray-100 px-4 py-3 flex items-center justify-between text-[13px]">
            <label className="flex items-center gap-2.5 cursor-pointer font-medium text-[#212121]">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) => toggleAllCart(e.target.checked)}
                className="accent-[#F85606] w-4 h-4"
              />
              SELECT ALL ({cart.length} ITEM{cart.length === 1 ? '' : 'S'})
            </label>
            <span className="text-[12px] text-emerald-600 flex items-center gap-1">
              <Truck className="w-3.5 h-3.5" /> Free shipping on orders Rs. 2,500+
            </span>
          </div>

          {/* Seller Groups */}
          {groupedBySeller.map(([sellerName, items]) => (
            <div key={sellerName} className="bg-white rounded-md border border-gray-100 overflow-hidden">
              <div className="px-4 py-2.5 bg-gray-50/80 border-b border-gray-100 flex items-center gap-2 text-[13px] font-semibold text-[#212121]">
                <Store className="w-4 h-4 text-[#F85606]" />
                <span>{sellerName}</span>
                {items[0]?.isMall && (
                  <span className="bg-[#D0011B] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm">
                    Mall
                  </span>
                )}
              </div>

              <div className="divide-y divide-gray-100">
                {items.map((item) => {
                  const saved = wishlist.includes(item.productId);
                  return (
                    <div key={item.key} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={item.selected}
                          onChange={() => toggleCartItem(item.key)}
                          className="accent-[#F85606] w-4 h-4 mt-2 shrink-0"
                        />
                        <Link
                          to={`/product/${item.productId}`}
                          className="w-20 h-20 rounded border border-gray-100 overflow-hidden shrink-0"
                        >
                          <ProductVisual visual={item.visual} color={item.colorHex} className="w-full h-full" />
                        </Link>

                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/product/${item.productId}`}
                            className="text-[13.5px] font-medium text-[#212121] hover:text-[#F85606] line-clamp-2"
                          >
                            {item.title}
                          </Link>
                          <p className="text-[12px] text-[#757575] mt-1">
                            {item.color} &bull; {item.size}
                          </p>
                          <div className="flex items-center gap-3 mt-2">
                            <button
                              type="button"
                              onClick={() => toggleWishlist(item.productId)}
                              className="text-[11px] text-gray-500 hover:text-[#F85606] flex items-center gap-1"
                            >
                              <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-[#F85606] text-[#F85606]' : ''}`} />
                              {saved ? 'Saved' : 'Wishlist'}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.key)}
                              className="text-[11px] text-gray-500 hover:text-red-600 flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Remove
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-6 pl-7 sm:pl-0">
                        <div className="text-left sm:text-right">
                          <p className="text-[15px] font-bold text-[#F85606]">{formatPKR(item.price)}</p>
                          {item.originalPrice > item.price && (
                            <p className="text-[11px] text-[#9E9E9E] line-through">
                              {formatPKR(item.originalPrice)}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center border border-gray-200 rounded">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, -1)}
                            className="w-7 h-7 flex items-center justify-center bg-gray-50 hover:bg-gray-100"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-[12.5px] font-semibold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, 1)}
                            className="w-7 h-7 flex items-center justify-center bg-gray-50 hover:bg-gray-100"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Right Order Summary */}
        <aside className="lg:col-span-4 bg-white rounded-md border border-gray-100 p-4 space-y-4 sticky top-24">
          <h2 className="text-[16px] font-bold text-[#212121]">Order Summary</h2>

          <div className="space-y-2 text-[13px]">
            <div className="flex justify-between text-[#757575]">
              <span>Subtotal ({totals.totalItems} items)</span>
              <span className="font-medium text-[#212121]">{formatPKR(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#757575]">
              <span>Shipping Fee</span>
              <span className="font-medium text-[#212121]">
                {totals.shipping === 0 ? (
                  <span className="text-emerald-600 font-semibold">FREE</span>
                ) : (
                  formatPKR(totals.shipping)
                )}
              </span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Voucher ({totals.appliedVoucher?.code})</span>
                <span>-{formatPKR(totals.discount)}</span>
              </div>
            )}
          </div>

          {/* Voucher Input */}
          <form onSubmit={handleApplyVoucher} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value)}
                placeholder="Enter Voucher Code"
                className="flex-1 border border-gray-300 rounded px-3 py-2 text-[12.5px] uppercase outline-none focus:border-[#F85606]"
              />
              <button
                type="submit"
                className="bg-[#2ABBE8] hover:bg-[#1BA5D0] text-white font-semibold text-[12px] px-4 rounded transition-colors"
              >
                APPLY
              </button>
            </div>
            {totals.voucherError && <p className="text-[11px] text-red-600">{totals.voucherError}</p>}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {VOUCHERS.filter((v) => claimedVouchers.includes(v.code) || v.code === 'DARAZ10').map((v) => (
                <button
                  key={v.code}
                  type="button"
                  onClick={() => {
                    setVoucherInput(v.code);
                    setAppliedCode(v.code);
                  }}
                  className="text-[10.5px] bg-orange-50 text-[#F85606] border border-orange-200 px-2 py-0.5 rounded flex items-center gap-1 hover:bg-orange-100"
                >
                  <Tag className="w-2.5 h-2.5" /> {v.code}
                </button>
              ))}
            </div>
          </form>

          <div className="border-t border-gray-200 pt-3 flex items-center justify-between">
            <span className="text-[14px] font-semibold text-[#212121]">Total</span>
            <span className="text-[20px] font-bold text-[#F85606]">{formatPKR(totals.total)}</span>
          </div>

          <button
            type="button"
            disabled={selectedItems.length === 0}
            onClick={() =>
              navigate('/checkout', {
                state: { voucherCode: totals.appliedVoucher?.code || '' },
              })
            }
            className="w-full bg-[#F85606] hover:bg-[#E04A00] disabled:bg-gray-300 text-white font-bold text-[13.5px] py-3 rounded-sm transition-colors"
          >
            PROCEED TO CHECKOUT ({totals.totalItems})
          </button>
        </aside>
      </div>
    </div>
  );
}
