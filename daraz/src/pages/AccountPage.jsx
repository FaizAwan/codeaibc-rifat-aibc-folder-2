import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  ShoppingCart,
  Ticket,
  Trash2,
  User,
} from 'lucide-react';
import { PRODUCTS, VOUCHERS, formatPKR } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import ProductVisual from '../components/ProductVisual';

const STATUS_BADGE = {
  Processing: 'bg-amber-100 text-amber-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-gray-100 text-gray-500',
};

export default function AccountPage({ defaultTab }) {
  const {
    user,
    loginDemo,
    loginCustom,
    logout,
    orders,
    cancelOrder,
    wishlist,
    toggleWishlist,
    addToCart,
    claimedVouchers,
    claimVoucher,
  } = useStore();

  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isSignupMode = searchParams.get('mode') === 'signup';

  const resolvedTab =
    defaultTab ||
    (location.pathname === '/orders'
      ? 'orders'
      : location.pathname === '/wishlist'
      ? 'wishlist'
      : 'profile');

  const [tab, setTab] = useState(resolvedTab);
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');

  // Keep tab synced with route shortcuts
  React.useEffect(() => {
    if (defaultTab) setTab(defaultTab);
    else if (location.pathname === '/orders') setTab('orders');
    else if (location.pathname === '/wishlist') setTab('wishlist');
  }, [defaultTab, location.pathname]);

  const wishlistProducts = PRODUCTS.filter((p) => wishlist.includes(p.id));

  if (!user && location.pathname === '/login') {
    const handleAuthSubmit = (e) => {
      e.preventDefault();
      if (!emailInput.trim()) return;
      loginCustom({
        name: nameInput.trim() || emailInput.split('@')[0],
        email: emailInput.trim(),
        phone: phoneInput.trim() || '0300-1234567',
      });
      navigate('/account');
    };

    return (
      <div className="max-w-[460px] mx-auto px-4 py-10">
        <div className="bg-white rounded-md border border-gray-100 shadow-xs p-6 space-y-5">
          <div>
            <h1 className="text-[20px] font-bold text-[#212121]">
              {isSignupMode ? 'Create your Daraz Account' : 'Welcome to Daraz! Please login.'}
            </h1>
            <p className="text-[12px] text-[#757575] mt-1">
              {isSignupMode ? 'Already a member?' : 'New member?'}{' '}
              <Link
                to={isSignupMode ? '/login' : '/login?mode=signup'}
                className="text-sky-600 font-semibold hover:underline"
              >
                {isSignupMode ? 'Login here' : 'Register here'}
              </Link>
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              loginDemo();
              navigate('/account');
            }}
            className="w-full bg-[#2E2E54] hover:bg-[#232344] text-white font-bold text-[13px] py-2.5 rounded transition-colors"
          >
            Instant 1-Click Demo Login (Ahmar Ali)
          </button>

          <div className="flex items-center gap-2 text-[11px] text-gray-400">
            <span className="flex-1 h-px bg-gray-200" />
            OR CONTINUE WITH EMAIL
            <span className="flex-1 h-px bg-gray-200" />
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3 text-[13px]">
            {isSignupMode && (
              <div>
                <label className="block text-[11.5px] text-[#757575] mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-[#F85606]"
                />
              </div>
            )}
            <div>
              <label className="block text-[11.5px] text-[#757575] mb-1">Email Address</label>
              <input
                required
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-[#F85606]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] text-[#757575] mb-1">Mobile Number</label>
              <input
                type="text"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="0300-1234567"
                className="w-full border border-gray-300 rounded px-3 py-2 outline-none focus:border-[#F85606]"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#F85606] hover:bg-[#E04A00] text-white font-bold text-[13.5px] py-2.5 rounded transition-colors"
            >
              {isSignupMode ? 'SIGN UP' : 'LOGIN'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-3 md:px-4 py-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Navigation */}
        <aside className="lg:col-span-3 bg-white rounded-md border border-gray-100 p-4 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-11 h-11 rounded-full bg-orange-100 text-[#F85606] flex items-center justify-center font-bold text-lg">
              {user ? user.name[0].toUpperCase() : 'G'}
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-[#212121] truncate">
                {user ? user.name : 'Guest Shopper'}
              </p>
              <p className="text-[11px] text-[#757575] truncate">
                {user ? user.email : 'Sign in to sync profile'}
              </p>
            </div>
          </div>

          <nav className="space-y-1 text-[13px]">
            {[
              { id: 'profile', label: 'My Profile & Address', icon: User },
              { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
              { id: 'wishlist', label: `My Wishlist (${wishlistProducts.length})`, icon: Heart },
              { id: 'vouchers', label: `Vouchers (${claimedVouchers.length})`, icon: Ticket },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded transition-colors ${
                    tab === item.id
                      ? 'bg-orange-50 text-[#F85606] font-semibold'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {user ? (
            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 border border-gray-200 hover:bg-gray-50 text-gray-600 text-[12px] font-semibold py-2 rounded"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="block text-center bg-[#F85606] hover:bg-[#E04A00] text-white text-[12.5px] font-bold py-2 rounded"
            >
              Login / Sign Up
            </Link>
          )}
        </aside>

        {/* Right Tab Content */}
        <section className="lg:col-span-9 space-y-4">
          {tab === 'profile' && (
            <div className="bg-white rounded-md border border-gray-100 p-5 space-y-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h1 className="text-[17px] font-bold text-[#212121]">Manage My Account</h1>
                {!user && (
                  <button
                    type="button"
                    onClick={loginDemo}
                    className="bg-[#F85606] text-white text-[12px] font-bold px-3.5 py-1.5 rounded"
                  >
                    1-Click Demo Sign In
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
                <div className="border border-gray-200 rounded-md p-4">
                  <p className="text-[11px] font-bold uppercase text-[#757575] mb-2">Personal Profile</p>
                  <p className="font-bold text-[#212121]">{user?.name || 'Guest Shopper'}</p>
                  <p className="text-[#757575] mt-0.5">{user?.email || 'Not signed in'}</p>
                  <p className="text-[#757575] mt-0.5">{user?.phone || 'Add phone at checkout'}</p>
                </div>
                <div className="border border-gray-200 rounded-md p-4">
                  <p className="text-[11px] font-bold uppercase text-[#757575] mb-2 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#F85606]" /> Default Delivery Address
                  </p>
                  <p className="font-bold text-[#212121]">{user?.city || 'Karachi — Gulshan-e-Iqbal'}</p>
                  <p className="text-[#757575] mt-0.5">
                    {user?.address || 'House 42, Street 11, Sector K, DHA Phase 5'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-3">
              <div className="bg-white rounded-md border border-gray-100 px-5 py-3.5">
                <h1 className="text-[17px] font-bold text-[#212121]">My Orders</h1>
              </div>

              {orders.length === 0 ? (
                <div className="bg-white rounded-md border border-gray-100 p-10 text-center">
                  <p className="text-sm text-gray-500 mb-3">You have not placed any orders yet.</p>
                  <Link to="/products" className="text-[#F85606] font-bold text-sm hover:underline">
                    Start Shopping &rarr;
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="bg-white rounded-md border border-gray-100 overflow-hidden">
                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                      <div>
                        <span className="font-bold text-[#212121]">Order #{order.id}</span>
                        <span className="text-gray-400 mx-2">&bull;</span>
                        <span className="text-[#757575]">Placed on {order.date}</span>
                        <span className="text-gray-400 mx-2">&bull;</span>
                        <span className="text-[#757575]">{order.paymentMethod}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            STATUS_BADGE[order.status] || 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {order.status}
                        </span>
                        {order.status === 'Processing' && (
                          <button
                            type="button"
                            onClick={() => cancelOrder(order.id)}
                            className="text-[11px] text-red-600 hover:underline font-medium"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="divide-y divide-gray-100">
                      {order.items.map((item, idx) => (
                        <div key={`${order.id}-${idx}`} className="p-4 flex items-center gap-3">
                          <div className="w-14 h-14 rounded border border-gray-100 overflow-hidden shrink-0">
                            <ProductVisual visual={item.visual} color={item.colorHex} className="w-full h-full" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <Link
                              to={`/product/${item.productId}`}
                              className="text-[13px] font-medium text-[#212121] hover:text-[#F85606] truncate block"
                            >
                              {item.title}
                            </Link>
                            <p className="text-[11px] text-[#757575]">
                              {item.color} &bull; {item.size} &bull; Qty: {item.quantity}
                            </p>
                          </div>
                          <span className="text-[13.5px] font-bold text-[#212121]">
                            {formatPKR(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="px-4 py-2.5 bg-gray-50/50 border-t border-gray-100 flex justify-between items-center text-[12.5px]">
                      <span className="text-[#757575]">Deliver to: {order.address?.city}</span>
                      <span>
                        Order Total: <strong className="text-[#F85606] text-[14px]">{formatPKR(order.total)}</strong>
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="bg-white rounded-md border border-gray-100 p-5 space-y-4">
              <h1 className="text-[17px] font-bold text-[#212121]">My Wishlist ({wishlistProducts.length})</h1>
              {wishlistProducts.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-gray-500 mb-3">Your wishlist is empty.</p>
                  <Link to="/products" className="text-[#F85606] font-bold text-sm hover:underline">
                    Discover Deals &rarr;
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {wishlistProducts.map((p) => (
                    <div key={p.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Link
                          to={`/product/${p.id}`}
                          className="w-16 h-16 rounded border border-gray-100 overflow-hidden shrink-0"
                        >
                          <ProductVisual visual={p.visual} color={p.colors[0]?.hex} className="w-full h-full" />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            to={`/product/${p.id}`}
                            className="text-[13.5px] font-medium text-[#212121] hover:text-[#F85606] line-clamp-2"
                          >
                            {p.title}
                          </Link>
                          <p className="text-[14px] font-bold text-[#F85606] mt-0.5">{formatPKR(p.price)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => addToCart(p)}
                          className="bg-[#F85606] hover:bg-[#E04A00] text-white text-[12px] font-semibold px-3.5 py-2 rounded flex items-center gap-1.5"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(p.id)}
                          className="p-2 text-gray-400 hover:text-red-600 border border-gray-200 rounded"
                          title="Remove"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'vouchers' && (
            <div className="bg-white rounded-md border border-gray-100 p-5 space-y-4">
              <h1 className="text-[17px] font-bold text-[#212121]">Daraz Vouchers</h1>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {VOUCHERS.map((v) => {
                  const claimed = claimedVouchers.includes(v.code);
                  return (
                    <div key={v.code} className="border border-dashed border-orange-300 bg-[#FFF7F3] rounded-md p-4">
                      <p className="text-[15px] font-extrabold text-[#F85606]">{v.title}</p>
                      <p className="text-[11.5px] text-gray-600 mt-1 min-h-[34px]">{v.description}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="font-mono text-[12px] font-bold bg-white px-2 py-0.5 rounded border border-orange-200">
                          {v.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => claimVoucher(v.code)}
                          className={`text-[11.5px] font-bold px-3 py-1 rounded ${
                            claimed
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-[#F85606] text-white hover:bg-[#E04A00]'
                          }`}
                        >
                          {claimed ? 'Collected' : 'Collect'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
