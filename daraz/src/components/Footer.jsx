import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Smartphone, Truck } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="mt-12 pb-16 md:pb-0">
      {/* Main Links Section */}
      <div className="bg-[#2E2E54] text-white/90 py-10">
        <div className="max-w-[1200px] mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <h3 className="text-[15px] font-bold text-white mb-3">Customer Care</h3>
            <ul className="space-y-1.5 text-[12px] text-white/80">
              <li><Link to="/orders" className="hover:text-white">Help Center</Link></li>
              <li><Link to="/products" className="hover:text-white">How to Buy</Link></li>
              <li><Link to="/orders" className="hover:text-white">Track Your Order</Link></li>
              <li><Link to="/account" className="hover:text-white">Returns &amp; Refunds</Link></li>
              <li><Link to="/products?mall=true" className="hover:text-white">DarazMall Warranty</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[15px] font-bold text-white mb-3">Daraz</h3>
            <ul className="space-y-1.5 text-[12px] text-white/80">
              <li><Link to="/products" className="hover:text-white">About Daraz</Link></li>
              <li><Link to="/products?flash=true" className="hover:text-white">Flash Sale Deals</Link></li>
              <li><Link to="/products?mall=true" className="hover:text-white">DarazMall Flagship Stores</Link></li>
              <li><Link to="/wishlist" className="hover:text-white">My Saved Wishlist</Link></li>
              <li><Link to="/account" className="hover:text-white">Daraz Affiliate &amp; Vouchers</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[15px] font-bold text-white mb-3">Shop Smarter</h3>
            <div className="bg-white/10 rounded-lg p-3.5 flex items-center gap-3 mb-3">
              <BrandLogo showText={false} size="sm" />
              <div>
                <p className="text-[12px] font-bold text-[#FACC15]">Happy Shopping</p>
                <p className="text-[11px] text-white/80">Download App for Exclusive Vouchers</p>
              </div>
            </div>
            <div className="flex gap-2">
              <span className="inline-flex items-center gap-1.5 bg-black/40 border border-white/20 px-2.5 py-1.5 rounded text-[11px]">
                <Smartphone className="w-3.5 h-3.5" /> App Store
              </span>
              <span className="inline-flex items-center gap-1.5 bg-black/40 border border-white/20 px-2.5 py-1.5 rounded text-[11px]">
                <Smartphone className="w-3.5 h-3.5" /> Google Play
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-[15px] font-bold text-white mb-3">Payment &amp; Trust</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {['Cash on Delivery', 'VISA', 'MasterCard', 'JazzCash', 'Easypaisa'].map((method) => (
                <span
                  key={method}
                  className="bg-white text-[#212121] text-[11px] font-semibold px-2.5 py-1 rounded shadow-xs"
                >
                  {method}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-4 text-[12px] text-emerald-300">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> Verified by Daraz
              </span>
              <span className="flex items-center gap-1">
                <Truck className="w-4 h-4" /> Nationwide Delivery
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="bg-white border-t border-gray-200 py-5">
        <div className="max-w-[1200px] mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#757575]">
          <p>&copy; {new Date().getFullYear()} Daraz Clone — Built with ReactJS &amp; Vite</p>
          <div className="flex items-center gap-3">
            <span>Pakistan</span>
            <span>&bull;</span>
            <span>Bangladesh</span>
            <span>&bull;</span>
            <span>Sri Lanka</span>
            <span>&bull;</span>
            <span>Nepal</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
