import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import { assetUrl } from '../utils/assetUrl';

export default function Hero() {
  return (
    <section className="w-full bg-transparent text-choc-cream overflow-hidden">
      {/* Full-Width Video */}
      <div className="w-full hero-video-fade">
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

      {/* Hero Headline & CTA Band Flowing on the Continuous Gradient */}
      <div className="border-t border-white/20">
        <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4 py-8 lg:py-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 hero-entrance">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-choc-gold-light mb-2">
              Homemade in Bangalore &middot; Since {siteConfig.establishedYear}
            </p>
            <h1 className="font-display text-[30px] sm:text-[42px] lg:text-[48px] font-bold text-white leading-[1.14] mb-2.5">
              Every Bite, A Little Moment of Magic.
            </h1>
            <p className="text-[15px] sm:text-[17px] text-choc-cream/95 leading-relaxed">
              Discover the irresistible world of Chockie Ganache, where rich chocolate, delightful flavours and beautiful creations come together.
            </p>
          </div>

          <div className="flex flex-wrap gap-3.5 shrink-0">
            <Link
              to="/chocolates"
              className="px-7 py-3.5 rounded-sm bg-choc-dark text-choc-cream text-[14px] sm:text-[15px] font-semibold tracking-wider uppercase hover:bg-choc-cocoa hover:-translate-y-0.5 transition-all duration-300 shadow-lg border border-choc-gold/40"
            >
              Shop Now
            </Link>
            <a
              href="#categories"
              className="px-7 py-3.5 rounded-sm border border-choc-cream/85 text-white text-[14px] sm:text-[15px] font-semibold tracking-wider uppercase hover:bg-choc-cream hover:text-choc-dark hover:-translate-y-0.5 transition-all duration-300"
            >
              Explore Our Collection
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
