import React, { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, Menu, X, CheckCircle2 } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useCart } from '../context/CartContext';
import { assetUrl } from '../utils/assetUrl';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About Us' },
  { to: '/shop', label: 'Shop' },
  { to: '/cakes', label: 'Cakes' },
  { to: '/chocolates', label: 'Chocolates' },
  { to: '/brownies', label: 'Brownies' },
  { to: '/contact', label: 'Contact Us' }
];

export default function Header() {
  const { totalCount, openDrawer, toastMessage, dismissToast } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `text-[16px] xl:text-[17px] font-medium transition-colors py-1.5 whitespace-nowrap ${
      isActive
        ? 'text-choc-gold-dark font-semibold border-b-2 border-choc-gold'
        : 'text-choc-dark hover:text-choc-gold-dark'
    }`;

  return (
    <>
      <div className="bg-choc-dark text-choc-cream text-xs sm:text-[13px] tracking-wide py-2 px-4 text-center border-b border-choc-gold/30">
        Same-day delivery in Bangalore before 12 PM
        <span className="hidden sm:inline"> &middot; Custom Cakes, Homemade Chocolates, Brownies &amp; Fudges &middot; WhatsApp: <span className="text-choc-gold-light font-medium">{siteConfig.phoneDisplay}</span></span>
      </div>

      <header
        className={`sticky top-0 z-40 bg-choc-cream border-b border-choc-rich/15 transition-shadow duration-300 ${
          scrolled ? 'shadow-md' : ''
        }`}
      >
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4 h-[84px] flex items-center justify-between gap-4 sm:gap-6">
          <Link to="/" className="flex items-center gap-3 shrink-0 min-w-0" onClick={() => setMobileOpen(false)}>
            <img
              src={assetUrl('/logo/logo.jpg')}
              alt="Chockie Ganache Logo"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover border-2 border-choc-gold shadow-sm shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-display text-lg sm:text-2xl font-bold text-choc-dark leading-tight truncate">
                {siteConfig.brandName}
              </span>
              <span className="text-[10px] sm:text-[11px] tracking-[0.14em] uppercase text-choc-gold-dark truncate">
                {siteConfig.tagline}
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center justify-center gap-6 xl:gap-8 flex-1" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-sm bg-choc-dark text-choc-cream text-[14px] sm:text-[15px] font-semibold tracking-wide uppercase hover:bg-choc-cocoa transition-colors"
              aria-label="Open Shopping Cart"
            >
              <ShoppingBag className="w-4 h-4 text-choc-gold-light" />
              <span>Cart</span>
              <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-choc-gold text-choc-dark text-xs font-bold">
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-sm text-choc-dark hover:bg-choc-ivory transition-colors"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Clean Mobile Menu */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 bg-choc-cream border-t border-choc-rich/15 ${
            mobileOpen ? 'max-h-[480px] opacity-100' : 'max-h-0 opacity-0 border-t-0'
          }`}
        >
          <div className="w-[94%] mx-auto px-2 py-4 space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 px-2 text-[15px] sm:text-[16px] font-medium text-choc-dark hover:bg-choc-ivory rounded-sm transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-2 text-[15px] sm:text-[16px] font-semibold text-choc-gold-dark hover:bg-choc-ivory rounded-sm transition-colors"
            >
              Cart ({totalCount})
            </Link>
          </div>
        </div>
      </header>

      {/* Cart Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-24 right-4 z-50 max-w-sm bg-choc-dark text-choc-cream border border-choc-gold/60 rounded-sm shadow-xl px-4 py-3 flex items-center gap-3 transition-all duration-300"
        >
          <CheckCircle2 className="w-5 h-5 text-choc-gold-light shrink-0" />
          <p className="text-sm leading-snug flex-1">{toastMessage}</p>
          <button
            type="button"
            onClick={openDrawer}
            className="text-xs font-semibold text-choc-gold-light underline shrink-0"
          >
            View Cart
          </button>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss"
            className="text-choc-cream/70 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
}
