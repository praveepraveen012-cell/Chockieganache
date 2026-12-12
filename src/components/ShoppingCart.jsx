import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, MessageSquare } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { buildWhatsAppOrderUrl, getLocalTodayISO } from '../services/whatsappService';
import { siteConfig } from '../config/siteConfig';
import { assetUrl } from '../utils/assetUrl';

export default function ShoppingCart({ compact = false, onCloseDrawer }) {
  const { cartItems, updateQty, removeItem, clearCart } = useCart();
  const todayISO = getLocalTodayISO();

  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    email: '',
    orderType: 'Delivery',
    houseNo: '',
    street: '',
    city: '',
    state: '',
    pinCode: '',
    preferredDate: '',
    notes: ''
  });
  const [error, setError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleDateChange = (val) => {
    if (val && val < todayISO) {
      setError('Past dates cannot be selected. Please choose today or a future date.');
      setCustomer((prev) => ({ ...prev, preferredDate: '' }));
      return;
    }
    setError('');
    setCustomer((prev) => ({ ...prev, preferredDate: val }));
  };

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!customer.name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    const digits = customer.phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (customer.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(customer.email.trim())) {
        setError('Please enter a valid email address.');
        return;
      }
    }

    if (customer.orderType === 'Delivery') {
      if (
        !customer.houseNo.trim() ||
        !customer.street.trim() ||
        !customer.city.trim() ||
        !customer.state.trim()
      ) {
        setError('Please complete all delivery address fields (House/Flat No, Street/Area, City, State).');
        return;
      }
      const pinDigits = customer.pinCode.replace(/\D/g, '');
      if (pinDigits.length !== 6) {
        setError('Please enter a valid 6-digit PIN Code.');
        return;
      }
    }

    if (customer.preferredDate && customer.preferredDate < todayISO) {
      setError('Delivery date cannot be in the past. Please choose today or a future date.');
      return;
    }

    const url = buildWhatsAppOrderUrl(cartItems, customer);
    window.open(url, '_blank', 'noopener,noreferrer');
    setSubmittedNotice(true);
  };

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-12 px-4">
        <ShoppingBag className="w-12 h-12 text-choc-gold-dark mx-auto mb-3 opacity-80" />
        <h3 className="font-display text-xl font-semibold text-choc-dark mb-2">
          Your Cart Is Empty
        </h3>
        <p className="text-sm text-choc-muted mb-6">
          Explore our homemade chocolates, celebration cakes, brownies, and fudges to get started.
        </p>
        <Link
          to="/chocolates"
          onClick={onCloseDrawer}
          className="inline-block px-6 py-3 rounded-sm bg-choc-dark text-choc-cream text-xs font-semibold uppercase tracking-wider hover:bg-choc-cocoa transition-colors"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className={compact ? 'space-y-6' : 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'}>
      {/* Cart Items List */}
      <div className={compact ? 'space-y-4' : 'lg:col-span-7 space-y-4'}>
        <div className="flex items-center justify-between px-4 py-3 bg-choc-cream/95 rounded-md border border-choc-rich/15">
          <h3 className="font-display text-lg font-semibold text-choc-dark">
            Selected Items ({cartItems.reduce((s, i) => s + i.qty, 0)})
          </h3>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs text-choc-muted hover:text-red-700 underline"
          >
            Clear Cart
          </button>
        </div>

        {cartItems.map((item, idx) => (
          <div
            key={`${item.id}-${item.variant}`}
            className="flex gap-4 p-4 bg-white rounded-md border border-choc-rich/15 shadow-sm transition-all duration-200"
          >
            <img
              src={assetUrl(item.image)}
              alt={item.name}
              className="w-20 h-20 rounded-sm object-cover shrink-0 bg-choc-ivory"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-semibold text-choc-dark truncate">
                    {item.name}
                  </h4>
                  <p className="text-xs text-choc-muted">
                    Variation: <span className="font-medium text-choc-dark">{item.variant}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  aria-label={`Remove ${item.name}`}
                  className="text-choc-muted hover:text-red-700 p-1 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="inline-flex items-center border border-choc-rich/20 rounded-sm bg-choc-cream/50">
                  <button
                    type="button"
                    onClick={() => updateQty(idx, -1)}
                    aria-label="Decrease quantity"
                    className="p-1.5 hover:bg-choc-ivory transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-semibold">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(idx, 1)}
                    aria-label="Increase quantity"
                    className="p-1.5 hover:bg-choc-ivory transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="text-xs text-choc-muted">
                  Pricing confirmed on WhatsApp
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Customer Details & Delivery Address Form */}
      <form
        onSubmit={handleOrderSubmit}
        noValidate
        className={`${
          compact ? '' : 'lg:col-span-5'
        } bg-white p-5 sm:p-6 rounded-md border border-choc-rich/15 shadow-sm space-y-4`}
      >
        <h3 className="font-display text-lg font-semibold text-choc-dark border-b border-choc-rich/10 pb-2">
          Customer &amp; Delivery Details
        </h3>

        <div>
          <label className="block text-xs font-medium text-choc-dark mb-1">Full Name *</label>
          <input
            type="text"
            required
            value={customer.name}
            onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
            placeholder="Your full name"
            className="w-full px-3 py-2 text-sm rounded-sm border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-choc-dark mb-1">Mobile Number *</label>
            <input
              type="tel"
              required
              value={customer.phone}
              onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
              placeholder="10-digit mobile"
              className="w-full px-3 py-2 text-sm rounded-sm border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-choc-dark mb-1">Email Address</label>
            <input
              type="email"
              value={customer.email}
              onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full px-3 py-2 text-sm rounded-sm border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-choc-dark mb-1">Preference *</label>
            <select
              value={customer.orderType}
              onChange={(e) => setCustomer({ ...customer, orderType: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-sm border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
            >
              <option value="Delivery">Delivery</option>
              <option value="Pickup">Pickup (Bangalore)</option>
            </select>
          </div>
          <div>
            <label htmlFor="deliveryDate" className="block text-xs font-medium text-choc-dark mb-1">
              Delivery Date
            </label>
            <input
              id="deliveryDate"
              type="date"
              min={todayISO}
              value={customer.preferredDate}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-sm border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
            />
          </div>
        </div>

        {customer.orderType === 'Delivery' && (
          <div className="space-y-3 pt-2 border-t border-choc-rich/10">
            <div className="text-xs font-semibold uppercase tracking-wider text-choc-gold-dark">
              Complete Delivery Address
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-choc-dark mb-1">House / Flat Number *</label>
                <input
                  type="text"
                  required
                  value={customer.houseNo}
                  onChange={(e) => setCustomer({ ...customer, houseNo: e.target.value })}
                  placeholder="e.g. Flat 204, Green Park"
                  className="w-full px-3 py-2 text-sm rounded-sm border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-choc-dark mb-1">Street / Area *</label>
                <input
                  type="text"
                  required
                  value={customer.street}
                  onChange={(e) => setCustomer({ ...customer, street: e.target.value })}
                  placeholder="e.g. Tata Nagar Circle"
                  className="w-full px-3 py-2 text-sm rounded-sm border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-choc-dark mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={customer.city}
                  onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                  placeholder="Bangalore"
                  className="w-full px-3 py-2 text-sm rounded-sm border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-choc-dark mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={customer.state}
                  onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                  placeholder="Karnataka"
                  className="w-full px-3 py-2 text-sm rounded-sm border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-choc-dark mb-1">PIN Code *</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={customer.pinCode}
                  onChange={(e) => setCustomer({ ...customer, pinCode: e.target.value })}
                  placeholder="560094"
                  className="w-full px-3 py-2 text-sm rounded-sm border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
                />
              </div>
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-choc-dark mb-1">Additional Order Instructions</label>
          <textarea
            rows="2"
            value={customer.notes}
            onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
            placeholder="Cake message, flavour notes, or landmark..."
            className="w-full px-3 py-2 text-sm rounded-sm border border-choc-rich/20 bg-choc-cream/40 focus:outline-none focus:border-choc-gold-dark"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-sm px-3 py-2">
            {error}
          </p>
        )}

        {submittedNotice && (
          <p className="text-xs text-choc-dark bg-choc-ivory border border-choc-gold rounded-sm px-3 py-2">
            WhatsApp order enquiry opened! Your cart remains saved here until you choose to clear it.
          </p>
        )}

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#25D366] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#20bd5a] transition-colors shadow-md"
        >
          <MessageSquare className="w-4 h-4" />
          Proceed to WhatsApp Order
        </button>

        <Link
          to="/chocolates"
          onClick={onCloseDrawer}
          className="block text-center text-xs font-medium text-choc-dark underline hover:text-choc-gold-dark"
        >
          Continue Shopping
        </Link>

        <p className="text-[11px] text-choc-muted leading-relaxed border-t border-choc-rich/10 pt-3">
          Note: Pricing and availability are confirmed via WhatsApp. Your order is confirmed only after {siteConfig.brandName} ({siteConfig.phoneDisplay}) responds and accepts it.
        </p>
      </form>
    </div>
  );
}
