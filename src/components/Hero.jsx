import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import { assetUrl } from '../utils/assetUrl';

export default function Hero() {
  return (
    <section className="w-full bg-choc-dark text-choc-cream overflow-hidden">
      {/* 100% Full-Width Video — Natural Aspect Ratio, Zero Cropping, Zero Sidebars */}
      <div className="w-full hero-video-fade">
        <video
          className="w-full h-auto block"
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

      {/* Dedicated Non-Obstructive Hero Headline & CTA Band */}
      <div className="border-t border-choc-gold/25 bg-choc-dark">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4 py-8 lg:py-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 hero-entrance">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-choc-gold-light mb-2">
              Handmade in Bangalore &middot; Since {siteConfig.establishedYear}
            </p>
            <h1 className="font-display text-[30px] sm:text-[42px] lg:text-[50px] font-bold text-choc-cream leading-[1.14] mb-3">
              Every Bite, A Little Moment of Magic.
            </h1>
            <p className="text-[15px] sm:text-[17px] text-choc-cream/90 leading-relaxed">
              Discover the irresistible world of Chockie Ganache, where rich chocolate, delightful flavours and beautiful creations come together.
            </p>
          </div>

          <div className="flex flex-wrap gap-3.5 shrink-0">
            <Link
              to="/shop"
              className="px-7 py-3.5 rounded-sm bg-choc-gold text-choc-dark text-[14px] sm:text-[15px] font-semibold tracking-wider uppercase hover:bg-choc-gold-light transition-all duration-200 shadow-lg"
            >
              Shop Now
            </Link>
            <a
              href="#categories"
              className="px-7 py-3.5 rounded-sm border border-choc-cream/65 text-choc-cream text-[14px] sm:text-[15px] font-semibold tracking-wider uppercase hover:bg-choc-cream hover:text-choc-dark transition-all duration-200"
            >
              Explore Our Collection
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
