import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gift,
  ShoppingBasket,
  Sparkles,
  Tag,
  Ticket,
  Truck,
  Zap,
} from 'lucide-react';
import {
  CATEGORIES,
  DARAZ_MALL_BRANDS,
  HERO_SLIDES,
  PRODUCTS,
  VOUCHERS,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import CategoryIcon from '../components/CategoryIcon';
import ProductCard from '../components/ProductCard';
import ProductVisual from '../components/ProductVisual';

function formatTimer(seconds) {
  const hrs = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return { hrs, mins, secs };
}

export default function HomePage() {
  const { claimedVouchers, claimVoucher } = useStore();
  const [hoveredCat, setHoveredCat] = useState(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(16714);
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(slideTimer);
  }, []);

  useEffect(() => {
    const countdown = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 16714));
    }, 1000);
    return () => clearInterval(countdown);
  }, []);

  const flashProducts = PRODUCTS.filter((p) => p.isFlashSale).slice(0, 6);
  const justForYou = PRODUCTS.slice(0, visibleCount);
  const timer = formatTimer(secondsLeft);
  const activeSlide = HERO_SLIDES[slideIdx];

  return (
    <div className="max-w-[1200px] mx-auto px-3 md:px-4 pt-3 space-y-6">
      {/* Hero Section: Category Mega-Menu + Carousel + Voucher Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3 relative">
        {/* Left Category Mega Menu (Desktop) */}
        <div
          className="hidden lg:block lg:col-span-3 bg-white rounded-md shadow-xs border border-gray-100 py-1.5 relative z-20"
          onMouseLeave={() => setHoveredCat(null)}
        >
          {CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              onMouseEnter={() => setHoveredCat(cat)}
              className="group"
            >
              <Link
                to={`/category/${cat.id}`}
                className={`flex items-center justify-between px-3 py-1.5 text-[12.5px] transition-colors ${
                  hoveredCat?.id === cat.id
                    ? 'bg-orange-50 text-[#F85606] font-medium'
                    : 'text-[#424242] hover:text-[#F85606]'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <CategoryIcon name={cat.icon} className="w-3.5 h-3.5 text-gray-500 group-hover:text-[#F85606]" />
                  <span className="truncate">{cat.name}</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
              </Link>
            </div>
          ))}

          {/* Flyout Subcategory Panel */}
          {hoveredCat && (
            <div className="absolute left-full top-0 ml-1 w-[340px] min-h-full bg-white rounded-md shadow-xl border border-gray-200 p-4 z-30">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2 mb-3">
                <h3 className="font-bold text-[14px] text-[#212121] flex items-center gap-2">
                  <CategoryIcon name={hoveredCat.icon} className="w-4 h-4 text-[#F85606]" />
                  {hoveredCat.name}
                </h3>
                <Link
                  to={`/category/${hoveredCat.id}`}
                  className="text-[11px] font-semibold text-[#F85606] hover:underline"
                >
                  Shop All
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {hoveredCat.subcategories.map((sub) => (
                  <Link
                    key={sub}
                    to={`/products?q=${encodeURIComponent(sub)}`}
                    className="text-[13px] text-gray-600 hover:text-[#F85606] hover:bg-orange-50/70 px-2.5 py-1.5 rounded transition-colors flex items-center justify-between"
                  >
                    <span>{sub}</span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Center Hero Carousel */}
        <div className="lg:col-span-7 relative rounded-md overflow-hidden shadow-xs min-h-[260px] md:min-h-[344px]">
          <div
            className="w-full h-full min-h-[260px] md:min-h-[344px] p-6 md:p-9 flex items-center justify-between text-white transition-all duration-500"
            style={{ background: activeSlide.bgGradient }}
          >
            <div className="max-w-md z-10 space-y-3">
              <span className="inline-block bg-white/20 backdrop-blur-xs text-white text-[10px] md:text-[11px] font-bold px-2.5 py-1 rounded-full tracking-wider uppercase">
                {activeSlide.badge}
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold leading-tight">
                {activeSlide.title}
              </h1>
              <p className="text-[12px] md:text-[14px] text-white/90 leading-relaxed">
                {activeSlide.subtitle}
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <Link
                  to={activeSlide.target}
                  className="bg-white text-[#F85606] hover:bg-orange-50 font-bold text-[13px] px-5 py-2.5 rounded-md shadow-sm transition-colors"
                >
                  {activeSlide.cta}
                </Link>
                <span className="text-[11px] font-medium bg-black/25 px-3 py-1.5 rounded-md">
                  {activeSlide.accentTag}
                </span>
              </div>
            </div>

            <div className="hidden sm:block w-44 h-44 md:w-52 md:h-52 rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20 shrink-0 rotate-3">
              <ProductVisual visual={activeSlide.visual} color="#F85606" className="w-full h-full" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            aria-label="Previous banner"
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/25 hover:bg-black/45 text-white flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
            aria-label="Next banner"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/25 hover:bg-black/45 text-white flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === slideIdx ? 'w-6 bg-white' : 'w-2 bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right Quick Voucher & App Card */}
        <div className="lg:col-span-2 bg-gradient-to-b from-[#FFF2EB] to-white rounded-md border border-orange-100 p-3.5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-md bg-[#F85606] text-white flex items-center justify-center">
                <Ticket className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[12px] font-bold text-[#212121] leading-tight">Collect Vouchers</p>
                <p className="text-[10px] text-[#757575]">Extra savings at checkout</p>
              </div>
            </div>

            <div className="space-y-2">
              {VOUCHERS.slice(0, 2).map((v) => {
                const claimed = claimedVouchers.includes(v.code);
                return (
                  <div
                    key={v.code}
                    className="bg-white border border-dashed border-orange-300 rounded p-2 text-[11px]"
                  >
                    <p className="font-bold text-[#F85606]">{v.title}</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">Code: {v.code}</p>
                    <button
                      type="button"
                      onClick={() => claimVoucher(v.code)}
                      className={`mt-1.5 w-full py-1 rounded text-[10px] font-bold transition-colors ${
                        claimed
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-[#F85606] text-white hover:bg-[#E04A00]'
                      }`}
                    >
                      {claimed ? 'Collected ✓' : 'Collect Now'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            to="/products?flash=true"
            className="text-center bg-[#2E2E54] hover:bg-[#232344] text-white text-[11px] font-semibold py-2 rounded transition-colors"
          >
            New User Exclusive Deals &rarr;
          </Link>
        </div>
      </section>

      {/* Quick Service Strip */}
      <section className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {[
          { label: 'DarazMall', sub: '100% Authentic', icon: Award, color: 'text-[#D0011B] bg-red-50', to: '/products?mall=true' },
          { label: 'Free Delivery', sub: 'Orders Rs. 2,500+', icon: Truck, color: 'text-emerald-600 bg-emerald-50', to: '/products?freeShipping=true' },
          { label: 'Flash Deals', sub: 'Limited Stock', icon: Zap, color: 'text-[#F85606] bg-orange-50', to: '/products?flash=true' },
          { label: 'Vouchers', sub: 'Save up to 50%', icon: Gift, color: 'text-purple-600 bg-purple-50', to: '/account' },
          { label: 'Daraz Mart', sub: 'Daily Groceries', icon: ShoppingBasket, color: 'text-green-600 bg-green-50', to: '/category/groceries-pets' },
          { label: 'Top Rated', sub: '4.5★ & Above', icon: Sparkles, color: 'text-amber-600 bg-amber-50', to: '/products?sort=rating' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              className="bg-white rounded-md p-2.5 flex items-center gap-2.5 border border-gray-100 hover:border-orange-200 hover:shadow-xs transition-all"
            >
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${item.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-[#212121] truncate">{item.label}</p>
                <p className="text-[10px] text-[#757575] truncate">{item.sub}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Flash Sale Section */}
      <section className="bg-white rounded-md border border-gray-100 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center flex-wrap gap-3 md:gap-6">
            <h2 className="text-[18px] font-bold text-[#212121] flex items-center gap-1.5">
              <Flame className="w-5 h-5 text-[#F85606] fill-[#F85606]" />
              Flash Sale
            </h2>
            <div className="flex items-center gap-2 text-[12px]">
              <span className="text-[#F85606] font-semibold">On Sale Now</span>
              <span className="text-gray-400">|</span>
              <span className="text-[#757575]">Ending in</span>
              <div className="flex items-center gap-1 font-mono font-bold text-white">
                <span className="bg-[#F85606] px-1.5 py-0.5 rounded">{timer.hrs}</span>
                <span className="text-[#F85606]">:</span>
                <span className="bg-[#F85606] px-1.5 py-0.5 rounded">{timer.mins}</span>
                <span className="text-[#F85606]">:</span>
                <span className="bg-[#F85606] px-1.5 py-0.5 rounded">{timer.secs}</span>
              </div>
            </div>
          </div>

          <Link
            to="/products?flash=true"
            className="text-[12px] font-bold text-[#F85606] border border-[#F85606] hover:bg-[#F85606] hover:text-white px-3 py-1.5 rounded transition-colors"
          >
            SHOP ALL PRODUCTS
          </Link>
        </div>

        <div className="p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {flashProducts.map((product) => (
            <ProductCard key={product.id} product={product} flashMode />
          ))}
        </div>
      </section>

      {/* Categories Grid */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[18px] font-bold text-[#212121]">Categories</h2>
          <Link to="/products" className="text-[12px] font-semibold text-[#F85606] hover:underline">
            Explore All &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 bg-white rounded-md border border-gray-100 overflow-hidden">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.id}`}
              className="p-3.5 border-r border-b border-gray-100 hover:shadow-md hover:z-10 bg-white flex flex-col items-center text-center gap-2 transition-all group"
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110"
                style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
              >
                <CategoryIcon name={cat.icon} className="w-6 h-6" />
              </div>
              <span className="text-[12px] font-medium text-[#212121] group-hover:text-[#F85606] leading-tight">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* DarazMall Official Stores */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-[18px] font-bold text-[#212121]">DarazMall</h2>
            <span className="bg-[#D0011B] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm">
              Official Stores
            </span>
          </div>
          <Link to="/products?mall=true" className="text-[12px] font-semibold text-[#F85606] hover:underline">
            Shop More &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {DARAZ_MALL_BRANDS.map((brand) => (
            <Link
              key={brand.id}
              to={`/products?q=${encodeURIComponent(brand.name.split(' ')[0])}&mall=true`}
              className="bg-white rounded-md border border-gray-100 overflow-hidden hover:shadow-md transition-all group"
            >
              <div
                className="h-20 flex items-center justify-center text-white font-extrabold text-[17px] tracking-tight relative"
                style={{ backgroundColor: brand.color }}
              >
                {brand.name.split(' ')[0]}
                <span className="absolute -bottom-3 bg-white text-[#212121] text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm border border-gray-100">
                  <Tag className="w-2.5 h-2.5 inline mr-1 text-[#F85606]" />
                  {brand.discount}
                </span>
              </div>
              <div className="pt-5 pb-3 px-2.5 text-center">
                <p className="text-[13px] font-bold text-[#212121] group-hover:text-[#F85606] truncate">
                  {brand.name}
                </p>
                <p className="text-[11px] text-[#757575] truncate mt-0.5">{brand.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Just For You */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[18px] font-bold text-[#212121]">Just For You</h2>
          <span className="text-[12px] text-[#757575]">Showing {justForYou.length} of {PRODUCTS.length} items</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {justForYou.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {visibleCount < PRODUCTS.length && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount(PRODUCTS.length)}
              className="border-2 border-[#F85606] text-[#F85606] hover:bg-[#F85606] hover:text-white font-bold text-[13px] px-16 py-2.5 rounded-sm transition-colors"
            >
              LOAD MORE
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
