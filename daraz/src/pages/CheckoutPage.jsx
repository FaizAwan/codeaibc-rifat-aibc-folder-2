import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  MapPin,
  ShieldCheck,
  Smartphone,
  Truck,
  Wallet,
} from 'lucide-react';
import { DELIVERY_CITIES, formatPKR } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { calculateOrderTotals } from '../utils/pricing';
import ProductVisual from '../components/ProductVisual';

const PAYMENT_OPTIONS = [
  { id: 'Cash on Delivery', label: 'Cash on Delivery (COD)', sub: 'Pay with cash at your doorstep', icon: Banknote },
  { id: 'Credit / Debit Card', label: 'Credit / Debit Card', sub: 'Visa, MasterCard, UnionPay', icon: CreditCard },
  { id: 'JazzCash / Easypaisa', label: 'JazzCash / Easypaisa', sub: 'Instant mobile wallet checkout', icon: Smartphone },
  { id: 'Daraz Wallet', label: 'Daraz Wallet', sub: 'Balance: Rs. 25,000 available', icon: Wallet },
];

export default function CheckoutPage() {
  const { user, cart, selectedCity, placeOrder } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  const buyNowItem = location.state?.buyNowItem || null;
  const initialVoucher = location.state?.voucherCode || '';

  const checkoutItems = useMemo(() => {
    if (buyNowItem) return [buyNowItem];
    return cart.filter((item) => item.selected);
  }, [buyNowItem, cart]);

  const [fullName, setFullName] = useState(user?.name || 'Ahmar Ali');
  const [phone, setPhone] = useState(user?.phone || '0300-1234567');
  const [city, setCity] = useState(user?.city || selectedCity);
  const [street, setStreet] = useState(user?.address || 'House 42, Street 11, Sector K, DHA Phase 5');
  const [deliverySpeed, setDeliverySpeed] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [voucherCode, setVoucherCode] = useState(initialVoucher);
  const [placedOrder, setPlacedOrder] = useState(null);

  const totals = useMemo(
    () => calculateOrderTotals(checkoutItems, voucherCode, deliverySpeed),
    [checkoutItems, voucherCode, deliverySpeed]
  );

  if (placedOrder) {
    return (
      <div className="max-w-[700px] mx-auto px-4 py-12">
        <div className="bg-white rounded-lg border border-gray-100 p-8 text-center shadow-xs space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#212121]">Thank You for Your Order!</h1>
          <p className="text-[13px] text-[#757575]">
            Your order <span className="font-bold text-[#212121]">{placedOrder.id}</span> has been confirmed and is
            being prepared for dispatch.
          </p>
          <div className="bg-gray-50 rounded-md p-4 text-left text-[13px] space-y-1.5 border border-gray-200">
            <div className="flex justify-between">
              <span className="text-[#757575]">Recipient</span>
              <span className="font-semibold">{placedOrder.address.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#757575]">Delivery To</span>
              <span className="font-semibold">{placedOrder.address.city}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#757575]">Payment Method</span>
              <span className="font-semibold">{placedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-200">
              <span className="font-bold">Total Payable</span>
              <span className="font-bold text-[#F85606] text-[15px]">{formatPKR(placedOrder.total)}</span>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/orders"
              className="bg-[#F85606] hover:bg-[#E04A00] text-white font-bold text-[13px] px-6 py-2.5 rounded"
            >
              Track My Order
            </Link>
            <Link
              to="/"
              className="border border-gray-300 hover:bg-gray-50 text-[#212121] font-semibold text-[13px] px-6 py-2.5 rounded"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="max-w-[700px] mx-auto px-4 py-14 text-center">
        <div className="bg-white rounded-md p-10 border border-gray-100">
          <h1 className="text-lg font-bold mb-2">Nothing selected for checkout</h1>
          <p className="text-sm text-gray-500 mb-5">Add items to your cart or choose Buy Now on any product.</p>
          <Link to="/products" className="bg-[#F85606] text-white font-semibold px-6 py-2.5 rounded text-sm">
            Shop Products
          </Link>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !street.trim()) return;
    const order = placeOrder({
      items: checkoutItems,
      address: { fullName, phone, city, street },
      paymentMethod,
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      discount: totals.discount,
      total: totals.total,
      removeFromCartKeys: buyNowItem ? [] : checkoutItems.map((i) => i.key),
    });
    setPlacedOrder(order);
  };

  return (
    <form onSubmit={handlePlaceOrder} className="max-w-[1200px] mx-auto px-3 md:px-4 py-5">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-[19px] font-bold text-[#212121]">Checkout</h1>
        <button type="button" onClick={() => navigate('/cart')} className="text-[12px] text-[#F85606] hover:underline">
          &larr; Back to Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* Delivery Address */}
          <div className="bg-white rounded-md border border-gray-100 p-4 md:p-5 space-y-3">
            <h2 className="text-[15px] font-bold text-[#212121] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#F85606]" /> Shipping &amp; Billing Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              <div>
                <label className="block text-[11.5px] text-[#757575] mb-1">Full Name *</label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-[#F85606]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] text-[#757575] mb-1">Phone Number *</label>
                <input
                  required
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-[#F85606]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] text-[#757575] mb-1">City / Region *</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 bg-white outline-none focus:border-[#F85606]"
                >
                  {DELIVERY_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] text-[#757575] mb-1">Street Address *</label>
                <input
                  required
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-[#F85606]"
                />
              </div>
            </div>
          </div>

          {/* Delivery Option */}
          <div className="bg-white rounded-md border border-gray-100 p-4 md:p-5 space-y-3">
            <h2 className="text-[15px] font-bold text-[#212121] flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#F85606]" /> Delivery Option
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'standard', title: 'Standard Delivery', sub: '2 - 4 Days • Free over Rs. 2,500', extra: 'Standard' },
                { id: 'express', title: 'Daraz Express Priority', sub: 'Next-Day Dispatch (+Rs. 150)', extra: '+Rs. 150' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDeliverySpeed(opt.id)}
                  className={`p-3 rounded-md border text-left transition-all ${
                    deliverySpeed === opt.id
                      ? 'border-[#F85606] bg-orange-50/70'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[13px] font-bold">
                    <span>{opt.title}</span>
                    <span className="text-[#F85606] text-[12px]">{opt.extra}</span>
                  </div>
                  <p className="text-[11.5px] text-[#757575] mt-0.5">{opt.sub}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-md border border-gray-100 p-4 md:p-5 space-y-3">
            <h2 className="text-[15px] font-bold text-[#212121] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#F85606]" /> Select Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`p-3.5 rounded-md border text-left flex items-start gap-3 transition-all ${
                      active ? 'border-[#F85606] bg-orange-50/60' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${active ? 'text-[#F85606]' : 'text-gray-500'}`} />
                    <div>
                      <p className="text-[13px] font-bold text-[#212121]">{opt.label}</p>
                      <p className="text-[11px] text-[#757575]">{opt.sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Items Review */}
          <div className="bg-white rounded-md border border-gray-100 p-4 md:p-5 space-y-3">
            <h2 className="text-[15px] font-bold text-[#212121]">Items ({totals.totalItems})</h2>
            <div className="divide-y divide-gray-100">
              {checkoutItems.map((item) => (
                <div key={item.key} className="py-3 flex items-center gap-3">
                  <div className="w-14 h-14 rounded border border-gray-100 overflow-hidden shrink-0">
                    <ProductVisual visual={item.visual} color={item.colorHex} className="w-full h-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-[#212121] truncate">{item.title}</p>
                    <p className="text-[11px] text-[#757575]">
                      {item.color} &bull; {item.size} &bull; Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="text-[13.5px] font-bold text-[#F85606] shrink-0">
                    {formatPKR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <aside className="lg:col-span-4 bg-white rounded-md border border-gray-100 p-4 md:p-5 space-y-4 sticky top-24">
          <h2 className="text-[16px] font-bold text-[#212121]">Order Summary</h2>

          <div>
            <label className="block text-[11.5px] text-[#757575] mb-1">Voucher Code</label>
            <input
              type="text"
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value)}
              placeholder="DARAZ10 / SAVE500 / FREESHIP"
              className="w-full border border-gray-300 rounded px-3 py-2 text-[12.5px] uppercase outline-none focus:border-[#F85606]"
            />
            {totals.voucherError && <p className="text-[11px] text-red-600 mt-1">{totals.voucherError}</p>}
          </div>

          <div className="space-y-2 text-[13px]">
            <div className="flex justify-between text-[#757575]">
              <span>Items Total</span>
              <span className="font-medium text-[#212121]">{formatPKR(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#757575]">
              <span>Delivery Fee</span>
              <span className="font-medium text-[#212121]">
                {totals.shipping === 0 ? 'FREE' : formatPKR(totals.shipping)}
              </span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-medium">
                <span>Voucher Discount</span>
                <span>-{formatPKR(totals.discount)}</span>
              </div>
            )}
          </div>

          <div className="border-t border-gray-200 pt-3 flex items-center justify-between">
            <span className="text-[14px] font-semibold">Total Amount</span>
            <span className="text-[20px] font-bold text-[#F85606]">{formatPKR(totals.total)}</span>
          </div>

          <button
            type="submit"
            className="w-full bg-[#F85606] hover:bg-[#E04A00] text-white font-bold text-[14px] py-3 rounded-sm transition-colors shadow-xs"
          >
            PLACE ORDER
          </button>
        </aside>
      </div>
    </form>
  );
}
