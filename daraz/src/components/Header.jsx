import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Globe,
  Heart,
  HelpCircle,
  Home,
  LayoutGrid,
  LogOut,
  MapPin,
  Package,
  Search,
  ShoppingCart,
  Smartphone,
  User,
  X,
} from 'lucide-react';
import { CATEGORIES, PRODUCTS, formatPKR } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import BrandLogo from './BrandLogo';
import CategoryIcon from './CategoryIcon';

export default function Header() {
  const {
    user,
    logout,
    cartCount,
    wishlist,
    recentSearches,
    addSearchHistory,
    selectedCity,
    showToast,
  } = useStore();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchBoxRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchFocused(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmed = query.trim().toLowerCase();
  const matchingProducts = trimmed
    ? PRODUCTS.filter(
        (p) =>
          p.title.toLowerCase().includes(trimmed) ||
          p.brand.toLowerCase().includes(trimmed) ||
          p.subcategory.toLowerCase().includes(trimmed)
      ).slice(0, 5)
    : [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) {
      navigate('/products');
      return;
    }
    addSearchHistory(query.trim());
    setSearchFocused(false);
    navigate(`/products?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 shadow-sm">
        {/* Top Utility Strip */}
        <div className="bg-[#F85606] text-white/95 text-[11px] border-b border-white/15 hidden md:block">
          <div className="max-w-[1200px] mx-auto px-4 h-7 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => showToast('Scan QR or download Daraz App for extra Rs. 500 off!', 'info')}
                className="flex items-center gap-1 hover:text-white transition-colors"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Save More on App</span>
              </button>
              <Link to="/products?mall=true" className="hover:text-white transition-colors">
                Sell On Daraz
              </Link>
              <Link to="/orders" className="hover:text-white transition-colors flex items-center gap-1">
                <HelpCircle className="w-3 h-3" />
                <span>Help &amp; Support</span>
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <Link to="/account" className="flex items-center gap-1 hover:text-white transition-colors">
                <MapPin className="w-3 h-3" />
                <span className="truncate max-w-[160px]">{selectedCity}</span>
              </Link>
              <Link to="/orders" className="hover:text-white transition-colors">
                Track My Order
              </Link>
              {user ? (
                <div className="flex items-center gap-3">
                  <Link to="/account" className="font-semibold text-white hover:underline">
                    {user.name}&apos;s Account
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex items-center gap-1 hover:text-white/80"
                  >
                    <LogOut className="w-3 h-3" /> Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 font-medium">
                  <Link to="/login" className="hover:underline">
                    LOGIN
                  </Link>
                  <span className="opacity-50">|</span>
                  <Link to="/login?mode=signup" className="hover:underline">
                    SIGN UP
                  </Link>
                </div>
              )}
              <span className="flex items-center gap-1 opacity-90">
                <Globe className="w-3 h-3" /> EN
              </span>
            </div>
          </div>
        </div>

        {/* Main Orange Header */}
        <div className="bg-[#F85606] text-white">
          <div className="max-w-[1200px] mx-auto px-3 md:px-4 h-16 md:h-[72px] flex items-center gap-3 md:gap-6">
            {/* Mobile Categories Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Open categories"
              className="md:hidden p-1.5 rounded-md hover:bg-white/15"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <LayoutGrid className="w-6 h-6" />}
            </button>

            {/* Daraz Brand Logo */}
            <Link to="/" className="shrink-0 group" aria-label="Daraz Home">
              <BrandLogo />
            </Link>

            {/* Search Bar with Autocomplete */}
            <div ref={searchBoxRef} className="flex-1 relative max-w-[680px]">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center bg-white rounded-md overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-orange-200"
              >
                <input
                  type="text"
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search in Daraz (e.g., Samsung, Earbuds, Coffee Maker, Jacket)"
                  className="w-full px-3.5 py-2.5 text-[13px] md:text-[14px] text-[#212121] placeholder-gray-400 outline-none bg-transparent"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="px-2 text-gray-400 hover:text-gray-600"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Search"
                  className="bg-[#FFE1D2] hover:bg-[#FFD0B8] text-[#F85606] px-4 md:px-5 py-2.5 flex items-center justify-center transition-colors"
                >
                  <Search className="w-5 h-5" />
                </button>
              </form>

              {searchFocused && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white text-[#212121] rounded-md shadow-xl border border-gray-200 z-50 overflow-hidden">
                  {trimmed ? (
                    <div>
                      <div className="px-3.5 py-2 bg-gray-50 text-[11px] font-semibold text-gray-500 uppercase tracking-wider flex justify-between">
                        <span>Matching Products</span>
                        <button
                          type="button"
                          onClick={handleSearchSubmit}
                          className="text-[#F85606] hover:underline normal-case"
                        >
                          View all results
                        </button>
                      </div>
                      {matchingProducts.length > 0 ? (
                        <div className="divide-y divide-gray-100">
                          {matchingProducts.map((p) => (
                            <Link
                              key={p.id}
                              to={`/product/${p.id}`}
                              onClick={() => addSearchHistory(p.brand)}
                              className="flex items-center justify-between px-3.5 py-2.5 hover:bg-orange-50/70 transition-colors"
                            >
                              <div className="min-w-0 pr-3">
                                <p className="text-[13px] font-medium text-[#212121] truncate">{p.title}</p>
                                <p className="text-[11px] text-gray-500">
                                  in {p.subcategory} • {p.brand}
                                </p>
                              </div>
                              <span className="text-[13px] font-bold text-[#F85606] shrink-0">
                                {formatPKR(p.price)}
                              </span>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <div className="px-4 py-4 text-[13px] text-gray-500">
                          No instant matches. Press Enter to search all products for &ldquo;{query}&rdquo;.
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-3.5">
                      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
                        Recent &amp; Trending Searches
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {recentSearches.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => {
                              setQuery(term);
                              addSearchHistory(term);
                              navigate(`/products?q=${encodeURIComponent(term)}`);
                            }}
                            className="px-2.5 py-1 rounded-full bg-gray-100 hover:bg-orange-50 hover:text-[#F85606] text-[12px] text-gray-700 transition-colors"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Action Icons */}
            <div className="flex items-center gap-2 md:gap-5 shrink-0">
              <Link
                to="/wishlist"
                className="hidden sm:flex items-center gap-1.5 hover:bg-white/10 px-2 py-1.5 rounded-md transition-colors relative"
                title="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 right-0.5 bg-white text-[#F85606] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                className="flex items-center gap-1.5 hover:bg-white/10 px-2 py-1.5 rounded-md transition-colors relative"
                aria-label="Shopping Cart"
              >
                <ShoppingCart className="w-6 h-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-white text-[#F85606] text-[11px] font-extrabold min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center shadow-sm">
                    {cartCount}
                  </span>
                )}
              </Link>

              <Link
                to={user ? '/account' : '/login'}
                className="hidden md:flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors"
              >
                <User className="w-4 h-4" />
                <span>{user ? user.name.split(' ')[0] : 'Account'}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Category Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-gray-200 max-h-[70vh] overflow-y-auto shadow-lg">
            <div className="p-3 border-b border-gray-100 flex items-center justify-between">
              <span className="font-bold text-[14px] text-[#212121]">All Categories</span>
              <Link to="/products" className="text-[12px] text-[#F85606] font-semibold">
                View All Products
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-1 p-2">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.id}`}
                  className="flex items-center gap-2 p-2 rounded hover:bg-orange-50 text-[12px] text-[#212121]"
                >
                  <CategoryIcon name={cat.icon} className="w-4 h-4 text-[#F85606] shrink-0" />
                  <span className="truncate">{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 flex items-center justify-around h-14 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]">
        <Link
          to="/"
          className={`flex flex-col items-center text-[10px] ${
            location.pathname === '/' ? 'text-[#F85606] font-semibold' : 'text-gray-500'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          Home
        </Link>
        <Link
          to="/products"
          className={`flex flex-col items-center text-[10px] ${
            location.pathname.startsWith('/products') || location.pathname.startsWith('/category')
              ? 'text-[#F85606] font-semibold'
              : 'text-gray-500'
          }`}
        >
          <LayoutGrid className="w-5 h-5 mb-0.5" />
          Explore
        </Link>
        <Link
          to="/cart"
          className={`flex flex-col items-center text-[10px] relative ${
            location.pathname === '/cart' ? 'text-[#F85606] font-semibold' : 'text-gray-500'
          }`}
        >
          <ShoppingCart className="w-5 h-5 mb-0.5" />
          {cartCount > 0 && (
            <span className="absolute -top-1 right-0 bg-[#F85606] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {cartCount}
            </span>
          )}
          Cart
        </Link>
        <Link
          to="/orders"
          className={`flex flex-col items-center text-[10px] ${
            location.pathname === '/orders' ? 'text-[#F85606] font-semibold' : 'text-gray-500'
          }`}
        >
          <Package className="w-5 h-5 mb-0.5" />
          Orders
        </Link>
        <Link
          to={user ? '/account' : '/login'}
          className={`flex flex-col items-center text-[10px] ${
            location.pathname === '/account' || location.pathname === '/login'
              ? 'text-[#F85606] font-semibold'
              : 'text-gray-500'
          }`}
        >
          <User className="w-5 h-5 mb-0.5" />
          Account
        </Link>
      </nav>
    </>
  );
}
