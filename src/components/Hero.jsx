import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import { assetUrl } from '../utils/assetUrl';

export default function Hero() {
  return (
    <section className="w-full bg-gradient-to-b from-choc-dark via-choc-cocoa to-choc-dark text-choc-cream overflow-hidden">
      {/* Full-Width Video with Balanced Height */}
      <div className="w-full hero-video-fade bg-choc-cocoa/40">
        <video
          className="w-full max-h-[50vh] sm:max-h-[56vh] lg:max-h-[60vh] object-cover object-center block"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={assetUrl('/images/hero-pralines.jpg')}
          aria-label="Chockie Ganache official hero banner video"
        >
          <source src={assetUrl('/videos/chockieganache-hero.mp4')} type="video/mp4" />
        </video>
      </div>

      {/* Dedicated Hero Headline & CTA Band */}
      <div className="border-t border-choc-gold/30 bg-gradient-to-r from-choc-dark via-choc-cocoa to-choc-dark">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4 py-7 lg:py-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 hero-entrance">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-choc-gold-light mb-2">
              Homemade in Bangalore &middot; Since {siteConfig.establishedYear}
            </p>
            <h1 className="font-display text-[30px] sm:text-[42px] lg:text-[48px] font-bold text-choc-cream leading-[1.14] mb-2.5">
              Every Bite, A Little Moment of Magic.
            </h1>
            <p className="text-[15px] sm:text-[17px] text-choc-cream/90 leading-relaxed">
              Discover the irresistible world of Chockie Ganache, where rich chocolate, delightful flavours and beautiful creations come together.
            </p>
          </div>

          <div className="flex flex-wrap gap-3.5 shrink-0">
            <Link
              to="/chocolates"
              className="px-7 py-3.5 rounded-sm bg-choc-gold text-choc-dark text-[14px] sm:text-[15px] font-semibold tracking-wider uppercase hover:bg-choc-gold-light hover:-translate-y-0.5 transition-all duration-300 shadow-lg"
            >
              Shop Now
            </Link>
            <a
              href="#categories"
              className="px-7 py-3.5 rounded-sm border border-choc-cream/65 text-choc-cream text-[14px] sm:text-[15px] font-semibold tracking-wider uppercase hover:bg-choc-cream hover:text-choc-dark hover:-translate-y-0.5 transition-all duration-300"
            >
              Explore Our Collection
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
