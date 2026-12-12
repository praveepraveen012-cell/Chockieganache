import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider } from '../context/CartContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Hero from '../components/Hero';
import Home from '../pages/Home';
import Contact from '../pages/Contact';
import Cakes from '../pages/Cakes';
import Chocolates from '../pages/Chocolates';
import Brownies from '../pages/Brownies';
import ProductCard from '../components/ProductCard';
import WhatsAppFloat from '../components/WhatsAppFloat';
import HelperChatbot from '../components/HelperChatbot';
import ContactForm from '../components/ContactForm';
import { products } from '../data/products';

function wrap(ui, initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <CartProvider>{ui}</CartProvider>
    </MemoryRouter>
  );
}

describe('Header, Hero, Pages & Footer', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders Header without Shop link, without same-day delivery text, and with Cart count', () => {
    wrap(<Header />);
    const nav = screen.getByRole('navigation', { name: 'Primary Navigation' });
    const links = Array.from(nav.querySelectorAll('a')).map((a) => a.textContent.trim());
    expect(links).toEqual(['Home', 'About Us', 'Cakes', 'Chocolates', 'Brownies', 'Contact Us']);
    expect(screen.queryByText(/Same-day delivery in Bangalore before 12 PM/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Open Shopping Cart/i })).toHaveTextContent('0');
  });

  it('renders Hero with full-width official chockieganache-hero.mp4 video and Homemade messaging', () => {
    wrap(<Hero />);
    const video = screen.getByLabelText(/Chockie Ganache official hero banner video/i);
    const source = video.querySelector('source');
    expect(source).toHaveAttribute('src', '/videos/chockieganache-hero.mp4');
    expect(video.className).toContain('w-full');
    expect(screen.getByText(/Homemade in Bangalore/i)).toBeInTheDocument();
    expect(screen.queryByText(/Handmade/i)).not.toBeInTheDocument();
  });

  it('omits enquiry form from Home page and includes it with map on Contact page', () => {
    wrap(<Home />);
    expect(screen.queryByRole('button', { name: /Send Enquiry/i })).not.toBeInTheDocument();

    wrap(<Contact />);
    expect(screen.getByRole('button', { name: /Send Enquiry/i })).toBeInTheDocument();
    expect(screen.getByTitle('Chockie Ganache Shop Location Map')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get Directions/i })).toHaveAttribute(
      'href',
      expect.stringContaining('google.com/maps')
    );
  });

  it('renders Footer with Powered by Grexotix linking only Grexotix to https://grexotix.com/', () => {
    wrap(<Footer />);
    const grexLink = screen.getByRole('link', { name: 'Grexotix' });
    expect(grexLink).toHaveAttribute('href', 'https://grexotix.com/');
    expect(grexLink).toHaveAttribute('target', '_blank');
    expect(grexLink).toHaveAttribute('rel', 'noopener noreferrer');
  });
});

describe('Category Sidebars on Cakes, Chocolates & Brownies Pages', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('filters Cakes via left-side category sidebar and search without reload', () => {
    wrap(<Cakes />);
    const totalCakes = products.filter((p) => p.category === 'cakes').length;
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${totalCakes} products`)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Celebration/i }));
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === 'Showing 1 products')
    ).toBeInTheDocument();
    expect(screen.getByText('Red Velvet Cream Cake')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /All Products/i }));
    fireEvent.change(screen.getByLabelText('Search products'), { target: { value: 'White Forest' } });
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === 'Showing 1 products')
    ).toBeInTheDocument();
  });

  it('filters Chocolates & Fudges via left-side category sidebar', () => {
    wrap(<Chocolates />);
    fireEvent.click(screen.getByRole('button', { name: /Chocolate Fudges/i }));
    expect(screen.getByText('Almond Fudge')).toBeInTheDocument();
    expect(screen.queryByText('Blueberry Chocolate')).not.toBeInTheDocument();
  });

  it('filters Brownies via left-side category sidebar', () => {
    wrap(<Brownies />);
    fireEvent.click(screen.getByRole('button', { name: /Freshly Baked/i }));
    expect(screen.getByText('Roasted Nut Chocolate Brownie')).toBeInTheDocument();
  });

  it('renders ProductCard without prices and adds to cart', () => {
    wrap(<ProductCard product={products.find((p) => p.id === 'choc-blueberry')} />);
    expect(screen.getByText('Blueberry Chocolate')).toBeInTheDocument();
    expect(screen.queryByText(/₹|Rs\./i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add to Cart/i }));
    expect(screen.getByRole('button', { name: /Added/i })).toBeInTheDocument();
  });
});

describe('Floating Chatbots', () => {
  it('renders WhatsApp floating icon with correct business URL', () => {
    wrap(<WhatsAppFloat />);
    const link = screen.getByRole('link', { name: /Chat with us on WhatsApp/i });
    expect(link.getAttribute('href')).toContain('https://wa.me/919035405857?text=');
  });

  it('opens cream Chockie Assistant without preloaded questions, sends conversation history to AI backend, and handles unconfigured backend', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          ok: true,
          configured: true,
          reply: 'Hello! Welcome to Chockie Ganache. Would you like to explore our chocolates, cakes or brownies?'
        })
      })
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          ok: false,
          configured: false,
          message: 'AI assistant API is not configured on this server yet.'
        })
      });

    wrap(<HelperChatbot />);
    fireEvent.click(screen.getByRole('button', { name: /Open AI virtual assistant/i }));

    expect(screen.getByText('Hello! Welcome to Chockie Ganache. How can I help you today?')).toBeInTheDocument();
    expect(screen.queryByText('What cakes are available?')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Type your message'), { target: { value: 'Hi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(screen.getByText(/Would you like to explore our chocolates/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText('Type your message'), { target: { value: 'Do you have cakes?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(screen.getByText(/AI assistant API is not configured/i)).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    fetchMock.mockRestore();
  });
});

describe('ContactForm Validation & Submission', () => {
  it('validates fields and handles both backend failure and success', async () => {
    wrap(<ContactForm />);

    fireEvent.click(screen.getByRole('button', { name: /Send Enquiry/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/fill in all required fields/i);

    fireEvent.change(screen.getByPlaceholderText('Your full name'), { target: { value: 'Ananya' } });
    fireEvent.change(screen.getByPlaceholderText('+91 9XXXXXXXXX'), { target: { value: '9876543210' } });
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'bad-email' } });
    fireEvent.change(screen.getByPlaceholderText(/Share your event date/i), { target: { value: 'Need a 1kg cake.' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Enquiry/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/valid email address/i);

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      json: async () => ({ ok: false, message: 'Server mail delivery failed.' })
    });
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'ananya@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Enquiry/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Server mail delivery failed/i);
    });

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ok: true, message: 'Thank you! Your enquiry has been sent.' })
    });
    fireEvent.click(screen.getByRole('button', { name: /Send Enquiry/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Thank you! Your enquiry has been sent/i);
    });

    fetchMock.mockRestore();
  });
});
