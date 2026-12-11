import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Heart,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Ticket,
  Truck,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  DELIVERY_CITIES,
  PRODUCTS,
  VOUCHERS,
  formatPKR,
  getDiscountPercent,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import ProductVisual from '../components/ProductVisual';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    addToCart,
    wishlist,
    toggleWishlist,
    selectedCity,
    setSelectedCity,
    claimedVouchers,
    claimVoucher,
    customReviews,
    addProductReview,
    customQna,
    addProductQuestion,
    showToast,
  } = useStore();

  const product = PRODUCTS.find((p) => p.id === id);

  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('details');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { from: 'seller', text: 'Assalam-o-Alaikum! How can we help you with this product today?' },
  ]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 6);
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 py-16 text-center">
        <h1 className="text-xl font-bold mb-2">Product Not Found</h1>
        <p className="text-gray-500 text-sm mb-4">This item may have been removed or moved.</p>
        <Link to="/products" className="bg-[#F85606] text-white px-5 py-2 rounded font-semibold text-sm">
          Browse All Products
        </Link>
      </div>
    );
  }

  const categoryObj = CATEGORIES.find((c) => c.id === product.category);
  const selectedColor = product.colors[selectedColorIdx] || product.colors[0];
  const selectedSize = product.sizes[selectedSizeIdx] || product.sizes[0];
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const isWishlisted = wishlist.includes(product.id);
  const cityInfo = DELIVERY_CITIES.find((c) => c.name === selectedCity) || DELIVERY_CITIES[0];

  const allReviews = [...(customReviews[product.id] || []), ...product.reviews];
  const allQna = [...(customQna[product.id] || []), ...product.qna];

  const handleAddToCart = () => {
    addToCart(product, {
      color: selectedColor,
      size: selectedSize,
      quantity,
    });
  };

  const handleBuyNow = () => {
    navigate('/checkout', {
      state: {
        buyNowItem: {
          key: `${product.id}__${selectedColor.name}__${selectedSize}`,
          productId: product.id,
          title: product.title,
          price: product.price,
          originalPrice: product.originalPrice,
          quantity,
          color: selectedColor.name,
          colorHex: selectedColor.hex,
          size: selectedSize,
          sellerName: product.seller.name,
          isMall: product.seller.isMall,
          freeShipping: product.freeShipping,
          visual: product.visual,
        },
      },
    });
  };

  const submitReview = (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    addProductReview(product.id, { rating: reviewRating, comment: reviewText.trim() });
    setReviewText('');
  };

  const submitQuestion = (e) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    addProductQuestion(product.id, questionText.trim());
    setQuestionText('');
  };

  const sendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatMessages((prev) => [
      ...prev,
      { from: 'user', text: msg },
      {
        from: 'seller',
        text: `Thanks for messaging ${product.seller.name}! Yes, "${product.title.slice(0, 28)}..." is ready for dispatch today.`,
      },
    ]);
    setChatInput('');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-3 md:px-4 py-4 space-y-5">
      {/* Breadcrumbs */}
      <nav className="text-[12px] text-[#757575] flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-[#F85606]">Home</Link>
        <span>/</span>
        {categoryObj && (
          <>
            <Link to={`/category/${categoryObj.id}`} className="hover:text-[#F85606]">
              {categoryObj.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-[#212121] truncate max-w-md">{product.title}</span>
      </nav>

      {/* Main Product Box */}
      <section className="bg-white rounded-md border border-gray-100 p-4 md:p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Gallery */}
        <div className="lg:col-span-4 space-y-3">
          <div className="aspect-square rounded-md border border-gray-100 overflow-hidden relative">
            <ProductVisual
              visual={product.visual}
              color={selectedColor?.hex || '#F85606'}
              className="w-full h-full"
            />
            {product.seller.isMall && (
              <span className="absolute top-3 left-3 bg-[#D0011B] text-white text-[11px] font-bold px-2 py-0.5 rounded-sm">
                DarazMall
              </span>
            )}
          </div>

          {/* Color Thumbnails */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {product.colors.map((c, idx) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setSelectedColorIdx(idx)}
                className={`w-16 h-16 rounded border-2 overflow-hidden shrink-0 transition-all ${
                  idx === selectedColorIdx ? 'border-[#F85606]' : 'border-gray-200 opacity-75 hover:opacity-100'
                }`}
              >
                <ProductVisual visual={product.visual} color={c.hex} className="w-full h-full" />
              </button>
            ))}
          </div>
        </div>

        {/* Center Info & Variant Picker */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <h1 className="text-[18px] md:text-[21px] font-semibold text-[#212121] leading-snug">
              {product.title}
            </h1>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <div className="flex items-center gap-2">
                <div className="flex items-center text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.round(product.rating) ? 'fill-amber-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className="text-sky-600 hover:underline"
                >
                  {product.rating} ({product.reviewCount + (customReviews[product.id]?.length || 0)} Ratings)
                </button>
                <span className="text-gray-300">|</span>
                <span className="text-[#757575]">{product.soldCount.toLocaleString()} Sold</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href).catch(() => {});
                    showToast('Product link copied!');
                  }}
                  className="text-gray-500 hover:text-[#F85606]"
                  title="Share"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="text-gray-500 hover:text-[#F85606]"
                  title="Add to Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#F85606] text-[#F85606]' : ''}`} />
                </button>
              </div>
            </div>

            <div className="mt-1.5 text-[12px] text-[#757575]">
              Brand:{' '}
              <Link to={`/products?q=${encodeURIComponent(product.brand)}`} className="text-sky-600 hover:underline">
                {product.brand}
              </Link>
            </div>
          </div>

          {/* Price Box */}
          <div className="border-y border-gray-100 py-3.5">
            <div className="text-[28px] font-bold text-[#F85606] leading-none">
              {formatPKR(product.price)}
            </div>
            {discount > 0 && (
              <div className="flex items-center gap-2 mt-1.5 text-[13px]">
                <span className="text-[#9E9E9E] line-through">{formatPKR(product.originalPrice)}</span>
                <span className="text-[#212121] font-semibold bg-orange-50 px-1.5 py-0.5 rounded">
                  -{discount}%
                </span>
              </div>
            )}

            {/* Claimable Vouchers */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[12px] text-[#757575]">Promotions:</span>
              {VOUCHERS.slice(0, 2).map((v) => {
                const claimed = claimedVouchers.includes(v.code);
                return (
                  <button
                    key={v.code}
                    type="button"
                    onClick={() => claimVoucher(v.code)}
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded border transition-colors ${
                      claimed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-[#FFF0E8] border-orange-300 text-[#F85606] hover:bg-orange-100'
                    }`}
                  >
                    <Ticket className="w-3 h-3" />
                    {claimed ? `${v.code} Collected` : `Get ${v.title}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Variant */}
          <div>
            <p className="text-[12.5px] text-[#757575] mb-2">
              Color Family: <span className="text-[#212121] font-semibold">{selectedColor.name}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded border text-[12px] transition-all ${
                    idx === selectedColorIdx
                      ? 'border-[#F85606] bg-orange-50/70 text-[#F85606] font-semibold'
                      : 'border-gray-200 text-[#212121] hover:border-gray-300'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Size / Option Variant */}
          <div>
            <p className="text-[12.5px] text-[#757575] mb-2">
              Option / Size: <span className="text-[#212121] font-semibold">{selectedSize}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size, idx) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSizeIdx(idx)}
                  className={`px-3 py-1.5 rounded border text-[12px] transition-all ${
                    idx === selectedSizeIdx
                      ? 'border-[#F85606] bg-orange-50/70 text-[#F85606] font-semibold'
                      : 'border-gray-200 text-[#212121] hover:border-gray-300'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="flex items-center gap-4 pt-1">
            <span className="text-[12.5px] text-[#757575]">Quantity</span>
            <div className="flex items-center border border-gray-200 rounded overflow-hidden">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-600"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-[13px] font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="w-8 h-8 flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-600"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <span className="text-[11px] text-emerald-600 font-medium">In Stock</span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={handleBuyNow}
              className="bg-[#2ABBE8] hover:bg-[#1BA5D0] text-white font-bold text-[14px] py-3 rounded-sm transition-colors shadow-xs"
            >
              Buy Now
            </button>
            <button
              type="button"
              onClick={handleAddToCart}
              className="bg-[#F85606] hover:bg-[#E04A00] text-white font-bold text-[14px] py-3 rounded-sm transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              <ShoppingCart className="w-4 h-4" /> Add to Cart
            </button>
          </div>
        </div>

        {/* Right Delivery & Seller Panel */}
        <div className="lg:col-span-3 space-y-3">
          <div className="bg-[#FAFAFA] border border-gray-200/80 rounded-md p-3.5 space-y-3 text-[12px]">
            <div>
              <p className="text-[11px] font-semibold text-[#757575] uppercase mb-1.5">Delivery</p>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-[12px] outline-none focus:border-[#F85606]"
                >
                  {DELIVERY_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-start justify-between gap-2 pt-2 border-t border-gray-200/70">
              <div className="flex items-start gap-2">
                <Truck className="w-4 h-4 text-gray-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#212121]">Standard Delivery</p>
                  <p className="text-[11px] text-[#757575]">Guaranteed in {cityInfo.eta}</p>
                </div>
              </div>
              <span className="font-bold text-[#212121]">
                {product.freeShipping ? 'FREE' : formatPKR(cityInfo.fee)}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[#212121]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{product.codAvailable ? 'Cash on Delivery Available' : 'Prepaid / Card / Wallet Only'}</span>
            </div>

            <div className="pt-2 border-t border-gray-200/70 space-y-2">
              <p className="text-[11px] font-semibold text-[#757575] uppercase">Service</p>
              <div className="flex items-start gap-2">
                <RotateCcw className="w-4 h-4 text-gray-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#212121]">14 Days Free Returns</p>
                  <p className="text-[11px] text-[#757575]">Change of mind is applicable</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-gray-600 shrink-0 mt-0.5" />
                <p className="font-medium text-[#212121]">{product.warranty}</p>
              </div>
            </div>
          </div>

          {/* Seller Card */}
          <div className="bg-[#FAFAFA] border border-gray-200/80 rounded-md p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] text-[#757575]">Sold by</p>
                <p className="text-[13px] font-bold text-[#212121] truncate flex items-center gap-1">
                  <Store className="w-3.5 h-3.5 text-[#F85606] shrink-0" />
                  {product.seller.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="text-[11px] font-semibold text-sky-600 hover:bg-sky-50 px-2 py-1 rounded flex items-center gap-1 shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" /> CHAT
              </button>
            </div>

            <div className="grid grid-cols-3 text-center border-y border-gray-200/70 py-2">
              <div>
                <p className="text-[10px] text-[#757575]">Positive Rating</p>
                <p className="text-[14px] font-bold text-[#212121]">{product.seller.rating}%</p>
              </div>
              <div className="border-x border-gray-200/70">
                <p className="text-[10px] text-[#757575]">Ship on Time</p>
                <p className="text-[14px] font-bold text-[#212121]">{product.seller.shipOnTime}%</p>
              </div>
              <div>
                <p className="text-[10px] text-[#757575]">Followers</p>
                <p className="text-[14px] font-bold text-[#212121]">{product.seller.followers}</p>
              </div>
            </div>

            <Link
              to={`/products?q=${encodeURIComponent(product.brand)}`}
              className="block text-center text-[12px] font-bold text-sky-600 hover:underline"
            >
              VISIT STORE
            </Link>
          </div>
        </div>
      </section>

      {/* Details, Reviews, Q&A Tabs */}
      <section className="bg-white rounded-md border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-200 text-[13px] font-semibold">
          {[
            { id: 'details', label: 'Product Details & Specs' },
            { id: 'reviews', label: `Ratings & Reviews (${allReviews.length})` },
            { id: 'qna', label: `Questions & Answers (${allQna.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3.5 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-[#F85606] text-[#F85606]'
                  : 'border-transparent text-gray-600 hover:text-[#212121]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {activeTab === 'details' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-[15px] font-bold text-[#212121] mb-3">Key Highlights</h2>
                <ul className="space-y-2 text-[13px] text-gray-700 list-disc pl-5">
                  {product.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-[15px] font-bold text-[#212121] mb-3">Specifications</h2>
                <div className="border border-gray-200 rounded overflow-hidden">
                  {Object.entries(product.specs).map(([k, v], idx) => (
                    <div
                      key={k}
                      className={`grid grid-cols-2 px-3.5 py-2 text-[12.5px] ${
                        idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                      }`}
                    >
                      <span className="text-[#757575] font-medium">{k}</span>
                      <span className="text-[#212121] font-semibold">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <form onSubmit={submitReview} className="bg-gray-50 border border-gray-200 rounded-md p-4 space-y-3">
                <h3 className="text-[14px] font-bold text-[#212121]">Write a Customer Review</h3>
                <div className="flex items-center gap-1.5">
                  <span className="text-[12px] text-gray-600 mr-1">Your Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-0.5"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share your experience with product quality and delivery..."
                  className="w-full border border-gray-300 rounded p-2.5 text-[13px] bg-white outline-none focus:border-[#F85606]"
                />
                <button
                  type="submit"
                  className="bg-[#F85606] hover:bg-[#E04A00] text-white text-[12.5px] font-semibold px-4 py-2 rounded"
                >
                  Submit Review
                </button>
              </form>

              {allReviews.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {allReviews.map((rev) => (
                    <div key={rev.id} className="py-3.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="flex text-amber-400">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating ? 'fill-amber-400' : 'text-gray-200'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[12.5px] font-semibold text-[#212121]">{rev.user}</span>
                          {rev.verified && (
                            <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-medium">
                              Verified Purchase
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-gray-400">{rev.date}</span>
                      </div>
                      <p className="text-[13px] text-gray-700 mt-1.5">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-gray-500">No written reviews yet. Be the first to review!</p>
              )}
            </div>
          )}

          {activeTab === 'qna' && (
            <div className="space-y-5">
              <form onSubmit={submitQuestion} className="flex gap-2">
                <input
                  type="text"
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Ask the seller a question about this product..."
                  className="flex-1 border border-gray-300 rounded px-3 py-2 text-[13px] outline-none focus:border-[#F85606]"
                />
                <button
                  type="submit"
                  className="bg-[#F85606] hover:bg-[#E04A00] text-white text-[13px] font-semibold px-5 py-2 rounded"
                >
                  Ask Question
                </button>
              </form>

              {allQna.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {allQna.map((item) => (
                    <div key={item.id} className="py-3 space-y-1.5 text-[13px]">
                      <p className="font-semibold text-[#212121]">
                        <span className="bg-orange-100 text-[#F85606] text-[10px] font-bold px-1.5 py-0.5 rounded mr-2">
                          Q
                        </span>
                        {item.question}
                        <span className="text-[11px] text-gray-400 font-normal ml-2">by {item.askedBy}</span>
                      </p>
                      <p className="text-gray-700">
                        <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-1.5 py-0.5 rounded mr-2">
                          A
                        </span>
                        {item.answer}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-gray-500">No questions yet. Ask anything about warranty, size, or delivery!</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <h2 className="text-[18px] font-bold text-[#212121] mb-3">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Seller Chat Modal */}
      {chatOpen && (
        <div className="fixed bottom-16 md:bottom-4 right-4 z-50 w-80 bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden">
          <div className="bg-[#F85606] text-white px-3.5 py-2.5 flex items-center justify-between">
            <div className="min-w-0">
              <p className="text-[13px] font-bold truncate">{product.seller.name}</p>
              <p className="text-[10px] text-orange-100">Usually replies in minutes</p>
            </div>
            <button type="button" onClick={() => setChatOpen(false)}>
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="h-56 p-3 overflow-y-auto space-y-2 bg-gray-50 text-[12px]">
            {chatMessages.map((m, i) => (
              <div
                key={i}
                className={`p-2 rounded-lg max-w-[85%] ${
                  m.from === 'user'
                    ? 'ml-auto bg-[#F85606] text-white'
                    : 'bg-white border border-gray-200 text-[#212121]'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>
          <form onSubmit={sendChat} className="p-2 border-t border-gray-200 flex gap-1.5">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 text-[12px] border border-gray-300 rounded px-2.5 py-1.5 outline-none focus:border-[#F85606]"
            />
            <button type="submit" className="bg-[#F85606] text-white px-3 py-1.5 rounded text-[12px] font-semibold">
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
