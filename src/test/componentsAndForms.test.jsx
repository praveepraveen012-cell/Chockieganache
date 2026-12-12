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

  it('renders Footer with Terms & Conditions, updated customer care email, and Powered by Grexotix', () => {
    wrap(<Footer />);
    const termsLink = screen.getByRole('link', { name: 'Terms & Conditions' });
    expect(termsLink).toHaveAttribute('href', '/terms');
    const emailLink = screen.getByRole('link', { name: 'customercare@chockirganache.com' });
    expect(emailLink).toHaveAttribute('href', 'mailto:customercare@chockirganache.com');
    const grexLink = screen.getByRole('link', { name: 'Grexotix' });
    expect(grexLink).toHaveAttribute('href', 'https://grexotix.com/');
    expect(grexLink).toHaveAttribute('target', '_blank');
    expect(grexLink).toHaveAttribute('rel', 'noopener noreferrer');
  });
});

describe('Common 4-Category Sidebar on Cakes, Chocolates & Brownies Pages', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('displays exact 5 categories in order and filters dynamically on Cakes, Chocolates, and Brownies pages', () => {
    const cakeCount = products.filter((p) => p.category === 'cakes').length;
    const chocCount = products.filter((p) => p.category === 'chocolates').length;
    const brownieCount = products.filter((p) => p.category === 'brownies').length;
    const fudgeCount = products.filter((p) => p.category === 'fudges').length;
    const allCount = cakeCount + chocCount + brownieCount + fudgeCount;

    // 1. Cakes page
    const { unmount } = wrap(<Cakes />);
    const sidebar = screen.getByRole('complementary', { name: 'Category Filter' });
    const labels = Array.from(sidebar.querySelectorAll('button span:first-child')).map((s) => s.textContent.trim());
    expect(labels).toEqual(['All Products', 'Cakes', 'Chocolates', 'Brownies', 'Chocolate Fudges']);
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${cakeCount} products`)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /All Products/i }));
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${allCount} products`)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Chocolate Fudges/i }));
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${fudgeCount} products`)
    ).toBeInTheDocument();
    unmount();

    // 2. Chocolates page
    const chocRender = wrap(<Chocolates />);
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${chocCount} products`)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Cakes/i }));
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${cakeCount} products`)
    ).toBeInTheDocument();
    chocRender.unmount();

    // 3. Brownies page
    wrap(<Brownies />);
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${brownieCount} products`)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Chocolates/i }));
    expect(
      screen.getByText((_, el) => el.tagName === 'SPAN' && el.textContent === `Showing ${chocCount} products`)
    ).toBeInTheDocument();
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

  it('opens cream Chockie Assistant, handles Hi via static fallback, and supports Retry on API failure', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      // 1. Simulate static Vite/GitHub host 404 -> uses grounded conversational engine
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        headers: { get: () => 'text/html' },
        json: async () => null
      })
      // 2. Simulate genuine backend 500 failure -> shows Retry button
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        headers: { get: () => 'application/json' },
        json: async () => ({
          ok: false,
          message: 'Assistant service temporarily unavailable.'
        })
      })
      // 3. Retry succeeds
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => 'application/json' },
        json: async () => ({
          ok: true,
          reply: 'Yes! We offer homemade celebration cakes including Classic Dark Chocolate Ganache Cake.'
        })
      });

    wrap(<HelperChatbot />);
    fireEvent.click(screen.getByRole('button', { name: /Open AI virtual assistant/i }));

    expect(screen.getByText('Hello! Welcome to Chockie Ganache. How can I help you today?')).toBeInTheDocument();
    expect(screen.queryByText('What cakes are available?')).not.toBeInTheDocument();

    // "Hi"
    fireEvent.change(screen.getByLabelText('Type your message'), { target: { value: 'Hi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(screen.getByText(/How can I make your day sweeter\?/i)).toBeInTheDocument();
    });

    // API failure triggers Retry button
    fireEvent.change(screen.getByLabelText('Type your message'), { target: { value: 'Do you have cakes?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
    });

    // Click Retry
    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));
    await waitFor(() => {
      expect(screen.getByText(/Classic Dark Chocolate Ganache Cake/i)).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledTimes(3);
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
