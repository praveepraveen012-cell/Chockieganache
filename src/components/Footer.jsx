import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import { assetUrl } from '../utils/assetUrl';

export default function Footer() {
  return (
    <footer className="bg-transparent text-choc-dark pt-14 pb-20 md:pb-8 border-t border-choc-dark/20">
      <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 pb-10 border-b border-choc-dark/20">
          <div>
            <Link to="/" className="flex items-center gap-3 mb-4">
              <img
                src={assetUrl('/logo/logo.jpg')}
                alt="Chockie Ganache Logo"
                className="w-12 h-12 rounded-full object-cover border-2 border-choc-dark"
              />
              <div>
                <div className="font-display text-lg font-bold text-choc-dark">
                  {siteConfig.brandName}
                </div>
                <div className="text-[11px] tracking-[0.14em] uppercase text-choc-cocoa font-semibold">
                  Homemade Chocolates &amp; Cakes
                </div>
              </div>
            </Link>
            <p className="text-[15px] text-choc-dark/85 leading-relaxed">
              Crafting homemade chocolates, celebration cakes, fudges, and brownies in Bangalore since {siteConfig.establishedYear} with ethically sourced ingredients and care.
            </p>
          </div>

          <div>
            <h3 className="font-display text-[18px] sm:text-[19px] font-semibold text-choc-dark mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-[15px]">
              <li><Link to="/" className="hover:text-choc-berry transition-colors font-medium">Home</Link></li>
              <li><Link to="/about" className="hover:text-choc-berry transition-colors font-medium">About Us</Link></li>
              <li><Link to="/cakes" className="hover:text-choc-berry transition-colors font-medium">Signature Cakes</Link></li>
              <li><Link to="/cart" className="hover:text-choc-berry transition-colors font-medium">Shopping Cart</Link></li>
              <li><Link to="/contact" className="hover:text-choc-berry transition-colors font-medium">Contact &amp; Bulk Orders</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-[18px] sm:text-[19px] font-semibold text-choc-dark mb-4">Collections</h3>
            <ul className="space-y-2.5 text-[15px]">
              <li><Link to="/cakes" className="hover:text-choc-berry transition-colors font-medium">Signature Cakes</Link></li>
              <li><Link to="/chocolates" className="hover:text-choc-berry transition-colors font-medium">Artisanal Chocolates</Link></li>
              <li><Link to="/brownies" className="hover:text-choc-berry transition-colors font-medium">Roasted Nut Brownies</Link></li>
              <li><Link to="/chocolates?sub=fudges" className="hover:text-choc-berry transition-colors font-medium">Chocolate Fudges</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-[18px] sm:text-[19px] font-semibold text-choc-dark mb-4">Visit &amp; Contact</h3>
            <p className="text-[15px] text-choc-dark/85 mb-2.5 leading-relaxed">
              {siteConfig.addressLine1}<br />
              {siteConfig.addressLine2}
            </p>
            <p className="text-[15px] mb-2.5">
              Phone / WhatsApp:{' '}
              <a href={siteConfig.phoneHref} className="font-semibold text-choc-dark hover:text-choc-berry hover:underline">
                {siteConfig.phoneDisplay}
              </a>
            </p>
            <p className="text-[15px] space-y-1">
              <a href={`mailto:${siteConfig.emailPrimary}`} className="block font-medium hover:text-choc-berry break-all">
                {siteConfig.emailPrimary}
              </a>
              <a href={`mailto:${siteConfig.emailSecondary}`} className="block font-medium hover:text-choc-berry break-all">
                {siteConfig.emailSecondary}
              </a>
            </p>
          </div>
        </div>

        {/* Stacked on mobile; aligned left/center with generous right clearance for floating AI icon & tooltip */}
        <div className="pt-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-[14px] sm:text-[15px] text-choc-dark/85 md:pr-44 lg:pr-52">
          <div>
            Copyright &copy; {new Date().getFullYear()} {siteConfig.brandName}. All Rights Reserved.
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-choc-berry font-medium transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-choc-berry font-medium transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>

          <div>
            Powered by{' '}
            <a
              href={siteConfig.grexotixUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-choc-dark hover:text-choc-berry underline decoration-choc-dark/50 underline-offset-4 transition-colors"
            >
              Grexotix
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
