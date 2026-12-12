import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider, useCart } from '../context/CartContext';
import ShoppingCart from '../components/ShoppingCart';
import { buildWhatsAppOrderMessage, buildWhatsAppOrderUrl, getLocalTodayISO } from '../services/whatsappService';
import { products } from '../data/products';

function CartHarness() {
  const { cartItems, totalCount, addToCart, updateQty, removeItem, clearCart } = useCart();
  return (
    <div>
      <span data-testid="count">{totalCount}</span>
      <span data-testid="items-len">{cartItems.length}</span>
      <button type="button" onClick={() => addToCart(products[0], '1 kg', 1)}>Add Cake 1kg</button>
      <button type="button" onClick={() => addToCart(products[0], '500 g', 2)}>Add Cake 500g</button>
      <button type="button" onClick={() => updateQty(0, 1)}>Inc First</button>
      <button type="button" onClick={() => removeItem(0)}>Remove First</button>
      <button type="button" onClick={clearCart}>Clear</button>
    </div>
  );
}

describe('Shopping Cart Context & Persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adds products, merges duplicate product+variant, updates qty, removes, and clears', () => {
    render(
      <CartProvider>
        <CartHarness />
      </CartProvider>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('0');

    fireEvent.click(screen.getByText('Add Cake 1kg'));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByTestId('items-len')).toHaveTextContent('1');

    fireEvent.click(screen.getByText('Add Cake 1kg'));
    expect(screen.getByTestId('count')).toHaveTextContent('2');
    expect(screen.getByTestId('items-len')).toHaveTextContent('1');

    fireEvent.click(screen.getByText('Add Cake 500g'));
    expect(screen.getByTestId('count')).toHaveTextContent('4');
    expect(screen.getByTestId('items-len')).toHaveTextContent('2');

    fireEvent.click(screen.getByText('Inc First'));
    expect(screen.getByTestId('count')).toHaveTextContent('5');

    fireEvent.click(screen.getByText('Remove First'));
    expect(screen.getByTestId('items-len')).toHaveTextContent('1');

    fireEvent.click(screen.getByText('Clear'));
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('persists cart to localStorage and restores on mount', () => {
    localStorage.setItem(
      'chockie_ganache_cart_v2',
      JSON.stringify([{ id: 'choc-blueberry', name: 'Blueberry Chocolate', variant: '100 g', qty: 3, image: '/images/choc-white-stars.jpg' }])
    );

    render(
      <CartProvider>
        <CartHarness />
      </CartProvider>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('3');
  });

  it('handles invalid JSON in localStorage gracefully', () => {
    localStorage.setItem('chockie_ganache_cart_v2', '{broken-json');

    render(
      <CartProvider>
        <CartHarness />
      </CartProvider>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });
});

describe('WhatsApp Order Generation, Address & Date Validation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('generates URL-encoded WhatsApp order URL with complete address, delivery date, and NO prices', () => {
    const items = [
      { id: 'choc-blueberry', name: 'Blueberry Chocolate', variant: '100 g', price: 200, qty: 2 },
      { id: 'cake-dark-ganache', name: 'Classic Dark Chocolate Ganache Cake', variant: '1 kg', price: null, qty: 1 }
    ];
    const customer = {
      name: 'Praveen',
      phone: '9876543210',
      email: 'praveen@example.com',
      orderType: 'Delivery',
      houseNo: 'Flat 204',
      street: 'Tata Nagar Circle',
      city: 'Bangalore',
      state: 'Karnataka',
      pinCode: '560094',
      preferredDate: '2026-12-20',
      notes: 'Ring the bell'
    };

    const msg = buildWhatsAppOrderMessage(items, customer, 'CG-20261212-1234');
    expect(msg).toContain('NEW ORDER ENQUIRY – CHOCKIE GANACHE');
    expect(msg).toContain('Order Reference: CG-20261212-1234');
    expect(msg).toContain('Customer Name: Praveen');
    expect(msg).toContain('Mobile Number: 9876543210');
    expect(msg).toContain('Delivery Address: Flat 204, Tata Nagar Circle, Bangalore, Karnataka, PIN: 560094');
    expect(msg).toContain('Preferred Delivery Date: 2026-12-20');
    expect(msg).toContain('Product Name: Blueberry Chocolate');
    expect(msg).toContain('Category: Fruit & Berry Chocolates');
    expect(msg).toContain('Quantity: 2');
    expect(msg).toContain('Selected Variant: 100 g');
    expect(msg).toContain('Total Number of Items: 3');
    expect(msg).toContain('Chockie Ganache Website');
    expect(msg).not.toMatch(/₹|Rs\.|Subtotal|TOTAL ESTIMATED/i);

    const url = buildWhatsAppOrderUrl(items, customer, 'CG-20261212-1234');
    expect(url.startsWith('https://wa.me/919035405857?text=')).toBe(true);
    expect(decodeURIComponent(url.split('?text=')[1])).toBe(msg);
  });

  it('renders empty cart state when cart has no items', () => {
    render(
      <MemoryRouter>
        <CartProvider>
          <ShoppingCart />
        </CartProvider>
      </MemoryRouter>
    );
    expect(screen.getByText(/Your Cart Is Empty/i)).toBeInTheDocument();
  });

  it('validates address, rejects past delivery dates, and opens WhatsApp URL on valid submission', () => {
    localStorage.setItem(
      'chockie_ganache_cart_v2',
      JSON.stringify([{ id: 'choc-blueberry', name: 'Blueberry Chocolate', variant: '100 g', qty: 2, image: '/images/choc-white-stars.jpg' }])
    );
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    render(
      <MemoryRouter>
        <CartProvider>
          <ShoppingCart />
        </CartProvider>
      </MemoryRouter>
    );

    const todayISO = getLocalTodayISO();
    const dateInput = screen.getByLabelText(/Delivery Date/i);
    expect(dateInput).toHaveAttribute('min', todayISO);

    // Past date rejection
    fireEvent.change(dateInput, { target: { value: '2020-01-01' } });
    expect(screen.getByRole('alert')).toHaveTextContent(/Past dates cannot be selected/i);

    // Fill required customer + incomplete address
    fireEvent.change(screen.getByPlaceholderText('Your full name'), { target: { value: 'Praveen' } });
    fireEvent.change(screen.getByPlaceholderText('10-digit mobile'), { target: { value: '9876543210' } });
    fireEvent.click(screen.getByRole('button', { name: /Proceed to WhatsApp Order/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/complete all delivery address fields/i);
    expect(openSpy).not.toHaveBeenCalled();

    // Fill complete address + valid today/future date
    fireEvent.change(screen.getByPlaceholderText(/Flat 204/i), { target: { value: 'Flat 204' } });
    fireEvent.change(screen.getByPlaceholderText(/Tata Nagar Circle/i), { target: { value: 'Tata Nagar Circle' } });
    fireEvent.change(screen.getByPlaceholderText('Bangalore'), { target: { value: 'Bangalore' } });
    fireEvent.change(screen.getByPlaceholderText('Karnataka'), { target: { value: 'Karnataka' } });
    fireEvent.change(screen.getByPlaceholderText('560094'), { target: { value: '560094' } });
    fireEvent.change(dateInput, { target: { value: todayISO } });

    fireEvent.click(screen.getByRole('button', { name: /Proceed to WhatsApp Order/i }));
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(openSpy.mock.calls[0][0]).toContain('https://wa.me/919035405857?text=');
    expect(decodeURIComponent(openSpy.mock.calls[0][0])).toContain('Flat 204, Tata Nagar Circle, Bangalore, Karnataka, PIN: 560094');

    openSpy.mockRestore();
  });
});
