import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, SlidersHorizontal, Star, X } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../data/catalog';
import ProductCard from '../components/ProductCard';

export default function CatalogPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const initialMall = searchParams.get('mall') === 'true';
  const initialFlash = searchParams.get('flash') === 'true';
  const initialFreeShip = searchParams.get('freeShipping') === 'true';
  const initialSort = searchParams.get('sort') || 'best';

  const [selectedBrands, setSelectedBrands] = useState([]);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [onlyMall, setOnlyMall] = useState(initialMall);
  const [onlyFlash, setOnlyFlash] = useState(initialFlash);
  const [onlyFreeShipping, setOnlyFreeShipping] = useState(initialFreeShip);
  const [onlyCod, setOnlyCod] = useState(false);
  const [sortBy, setSortBy] = useState(initialSort);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeCategory = CATEGORIES.find((c) => c.id === slug);
  const allBrands = useMemo(
    () => Array.from(new Set(PRODUCTS.map((p) => p.brand))).sort(),
    []
  );

  const toggleBrand = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetAllFilters = () => {
    setSelectedBrands([]);
    setMinPrice('');
    setMaxPrice('');
    setMinRating(0);
    setOnlyMall(false);
    setOnlyFlash(false);
    setOnlyFreeShipping(false);
    setOnlyCod(false);
    setSortBy('best');
    if (searchParams.toString()) {
      setSearchParams({});
    }
  };

  const filteredProducts = useMemo(() => {
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const mallParam = searchParams.get('mall') === 'true' || onlyMall;
    const flashParam = searchParams.get('flash') === 'true' || onlyFlash;
    const freeParam = searchParams.get('freeShipping') === 'true' || onlyFreeShipping;

    let list = PRODUCTS.filter((p) => {
      if (slug && p.category !== slug) return false;
      if (q) {
        const hay = `${p.title} ${p.brand} ${p.subcategory} ${p.seller.name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
      if (minPrice !== '' && p.price < Number(minPrice)) return false;
      if (maxPrice !== '' && p.price > Number(maxPrice)) return false;
      if (minRating > 0 && p.rating < minRating) return false;
      if (mallParam && !p.seller.isMall) return false;
      if (flashParam && !p.isFlashSale) return false;
      if (freeParam && !p.freeShipping) return false;
      if (onlyCod && !p.codAvailable) return false;
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'sold') {
      list = [...list].sort((a, b) => b.soldCount - a.soldCount);
    }

    return list;
  }, [
    slug,
    searchParams,
    selectedBrands,
    minPrice,
    maxPrice,
    minRating,
    onlyMall,
    onlyFlash,
    onlyFreeShipping,
    onlyCod,
    sortBy,
  ]);

  const filterSidebarContent = (
    <div className="space-y-5 text-[13px]">
      <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
        <span className="font-bold text-[#212121] flex items-center gap-1.5">
          <Filter className="w-4 h-4 text-[#F85606]" /> Filters
        </span>
        <button
          type="button"
          onClick={resetAllFilters}
          className="text-[11px] text-[#F85606] hover:underline flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Categories */}
      <div>
        <h3 className="font-semibold text-[#212121] mb-2">Category</h3>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          <Link
            to="/products"
            className={`block py-1 px-2 rounded text-[12px] ${
              !slug ? 'bg-orange-50 text-[#F85606] font-semibold' : 'text-gray-600 hover:text-[#F85606]'
            }`}
          >
            All Categories
          </Link>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.id}`}
              className={`block py-1 px-2 rounded text-[12px] ${
                slug === cat.id
                  ? 'bg-orange-50 text-[#F85606] font-semibold'
                  : 'text-gray-600 hover:text-[#F85606]'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Services & Promotions */}
      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-[#212121] mb-2">Service &amp; Promotion</h3>
        <div className="space-y-2 text-[12.5px]">
          {[
            { label: 'DarazMall Official', checked: onlyMall, onChange: () => setOnlyMall((v) => !v) },
            { label: 'Flash Sale Deals', checked: onlyFlash, onChange: () => setOnlyFlash((v) => !v) },
            { label: 'Free Delivery', checked: onlyFreeShipping, onChange: () => setOnlyFreeShipping((v) => !v) },
            { label: 'Cash on Delivery', checked: onlyCod, onChange: () => setOnlyCod((v) => !v) },
          ].map((opt) => (
            <label key={opt.label} className="flex items-center gap-2 cursor-pointer text-gray-700">
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={opt.onChange}
                className="accent-[#F85606] w-3.5 h-3.5"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-[#212121] mb-2">Price (Rs.)</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full border border-gray-300 rounded px-2 py-1.5 text-[12px] outline-none focus:border-[#F85606]"
          />
          <span className="text-gray-400">-</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full border border-gray-300 rounded px-2 py-1.5 text-[12px] outline-none focus:border-[#F85606]"
          />
        </div>
      </div>

      {/* Brands */}
      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-[#212121] mb-2">Brand</h3>
        <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1 text-[12.5px]">
          {allBrands.map((brand) => (
            <label key={brand} className="flex items-center gap-2 cursor-pointer text-gray-700">
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="accent-[#F85606] w-3.5 h-3.5"
              />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div className="border-t border-gray-100 pt-4">
        <h3 className="font-semibold text-[#212121] mb-2">Rating</h3>
        <div className="space-y-1.5">
          {[4.8, 4.5, 4].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setMinRating(minRating === r ? 0 : r)}
              className={`w-full flex items-center gap-1.5 px-2 py-1 rounded text-[12px] ${
                minRating === r ? 'bg-orange-50 text-[#F85606] font-semibold' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{r} &amp; Up</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1200px] mx-auto px-3 md:px-4 py-4">
      {/* Breadcrumb */}
      <div className="text-[12px] text-[#757575] mb-3 flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-[#F85606]">
          Home
        </Link>
        <span>/</span>
        <span className="text-[#212121] font-medium">
          {activeCategory ? activeCategory.name : initialQuery ? `Search: "${initialQuery}"` : 'All Products'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-md border border-gray-100 p-4 h-fit">
          {filterSidebarContent}
        </aside>

        {/* Main Results */}
        <div className="lg:col-span-9 space-y-3">
          {/* Top Sort & Count Bar */}
          <div className="bg-white rounded-md border border-gray-100 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[16px] md:text-[18px] font-bold text-[#212121]">
                {activeCategory ? activeCategory.name : initialQuery ? `Results for "${initialQuery}"` : 'Explore Daraz Products'}
              </h1>
              <p className="text-[12px] text-[#757575]">
                {filteredProducts.length} item{filteredProducts.length === 1 ? '' : 's'} found
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden flex items-center gap-1.5 border border-gray-300 px-3 py-1.5 rounded text-[12px] font-medium bg-white"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
              </button>

              <label className="text-[12px] text-[#757575] hidden sm:inline">Sort By:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded px-2.5 py-1.5 text-[12.5px] bg-white outline-none focus:border-[#F85606]"
              >
                <option value="best">Best Match</option>
                <option value="sold">Most Sold</option>
                <option value="rating">Top Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-md border border-gray-100 p-12 text-center">
              <p className="text-[16px] font-bold text-[#212121] mb-1">No matching products found</p>
              <p className="text-[13px] text-[#757575] mb-4">
                Try clearing some filters or searching with a broader keyword.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="bg-[#F85606] hover:bg-[#E04A00] text-white text-[13px] font-semibold px-5 py-2 rounded"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex justify-end lg:hidden">
          <div className="w-80 max-w-full bg-white h-full overflow-y-auto p-4">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 rounded hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebarContent}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full bg-[#F85606] text-white font-bold py-2.5 rounded text-[13px]"
            >
              Show {filteredProducts.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
