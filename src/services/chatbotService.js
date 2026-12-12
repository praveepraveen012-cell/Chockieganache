import { siteConfig } from '../config/siteConfig';
import { products } from '../data/products';

/**
 * Grounded conversational responder used when running on static hosting
 * (Vite dev server / GitHub Pages) where PHP is not executed.
 * Never invents prices, stock availability, or unsupported delivery promises.
 */
export function generateGroundedReply(message, history = []) {
  const q = (message || '').toLowerCase().trim();
  const prevUserText = history
    .filter((m) => m.role === 'user')
    .map((m) => (m.text || '').toLowerCase())
    .join(' ');

  if (/^(hi|hello|hey|hii+|good morning|good afternoon|good evening)\b/i.test(q)) {
    return 'Hello! Welcome to Chockie Ganache! How can I make your day sweeter?';
  }

  if (/^(how are you|how r u|whats up|what's up)\b/i.test(q)) {
    return 'I am doing great, thank you! Would you like to explore our homemade chocolates, celebration cakes, brownies, or chocolate fudges today?';
  }

  if (/^(thanks|thank you|ok|okay|great|cool)\b/i.test(q)) {
    return 'You are most welcome! Let me know if you need help finding any cake, chocolate, brownie, or placing an order.';
  }

  // Context-aware follow-up handling
  const isFollowUp = /\b(more|flavours|flavors|varieties|options|them|those|tell me more|what else)\b/.test(q);
  const contextQuery = isFollowUp ? `${prevUserText} ${q}` : q;

  // Specific product lookup
  const stopWords = new Set(['what', 'have', 'show', 'with', 'does', 'your', 'about', 'sell', 'offer', 'available', 'cakes', 'chocolates', 'brownies', 'fudges', 'order', 'price', 'cost']);
  const keywords = contextQuery
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !stopWords.has(w));

  const matchedProducts = keywords.length
    ? products.filter((p) => keywords.some((k) => p.name.toLowerCase().includes(k)))
    : [];

  if (matchedProducts.length > 0 && matchedProducts.length <= 3) {
    const details = matchedProducts
      .map((p) => `• ${p.name} (${p.categoryLabel}): ${p.shortDesc}`)
      .join('\n');
    return `${details}\n\nYou can select your preferred variation and add it to your cart to enquire via WhatsApp.`;
  }

  if (/\b(what products|sell|offer|menu|collection|collections)\b/.test(contextQuery) && !/\b(cake|chocolate|brownie|fudge)\b/.test(q)) {
    return 'We offer delicious homemade chocolates, celebration cakes, brownies and chocolate fudges. What would you like to explore?';
  }

  if (/\b(custom cake|customise|customize|birthday cake|wedding cake)\b/.test(contextQuery)) {
    return `Please contact our team through WhatsApp (${siteConfig.phoneDisplay}) or our Contact Us page (${siteConfig.emailPrimary}) to enquire about your custom cake requirements.`;
  }

  if (/\b(cake|cakes|truffle|ganache|white forest|red velvet|doll)\b/.test(contextQuery)) {
    const cakeNames = products
      .filter((p) => p.category === 'cakes')
      .map((p) => p.name)
      .join(', ');
    return `Yes! We have a collection of homemade celebration cakes: ${cakeNames}. You can explore them in our Cakes section and add your selection to the cart.`;
  }

  if (/\b(fudge|fudges)\b/.test(contextQuery)) {
    const fudgeNames = products
      .filter((p) => p.category === 'fudges')
      .map((p) => p.name)
      .join(', ');
    return `We craft homemade Chocolate Fudges including ${fudgeNames}. You can find them under Chocolate Fudges in our Chocolates section.`;
  }

  if (/\b(chocolate|chocolates|berry|blueberry|cranberry|almond|crunch|fruit|nut|plain)\b/.test(contextQuery)) {
    return 'We offer homemade Plain Chocolates (Milk, Dark, White, Assorted), Almond Crunch, Blueberry & Cranberry Chocolates, Dark Nut, Dark Almond Crunch, and Fruit & Nut Chocolates. You can explore all varieties in our Chocolates section.';
  }

  if (/\b(brownie|brownies)\b/.test(contextQuery)) {
    return 'We bake Roasted Nut Chocolate Brownies and Assorted Brownie Gift Packs. You can view and add them to your cart in our Brownies section.';
  }

  if (/\b(deliver|delivery|bangalore|shipping|ship|area)\b/.test(contextQuery)) {
    return `We offer delivery in Bangalore and standard shipping. Please contact our team on WhatsApp (${siteConfig.phoneDisplay}) or at ${siteConfig.emailPrimary} for delivery availability in your area.`;
  }

  if (/\b(order|cart|buy|whatsapp|checkout|how can i|how to)\b/.test(contextQuery)) {
    return 'You can explore our products, add your favourites to the cart, enter your delivery address and preferred delivery date, and proceed to WhatsApp to confirm your order with our team.';
  }

  if (/\b(contact|phone|call|email|address|shop|where|location|bulk|corporate|gifting)\b/.test(contextQuery)) {
    return `Our studio is located at ${siteConfig.addressLine1} ${siteConfig.addressLine2} (with an interactive map and Get Directions on our Contact Us page). You can reach customer care at ${siteConfig.phoneDisplay} or ${siteConfig.emailPrimary}.`;
  }

  if (/\b(about|story|2022|who are you|chockie ganache)\b/.test(contextQuery)) {
    return `Chockie Ganache began in ${siteConfig.establishedYear} in Bangalore. Every chocolate, cake, brownie, and fudge is homemade with prior care and ethically sourced ingredients.`;
  }

  if (/\b(price|prices|cost|rate|how much|stock|available)\b/.test(contextQuery)) {
    return `Pricing and availability are confirmed directly by our team based on your selected items and pack sizes. You can add items to your cart and proceed to WhatsApp (${siteConfig.phoneDisplay}) or email ${siteConfig.emailPrimary} for confirmation.`;
  }

  return "I'm here to help with Chockie Ganache products, orders and website information. Is there anything about our collections I can help you with?";
}

/**
 * Sends a conversational turn to /api/chat.php.
 * - On static hosts (Vite dev / GitHub Pages where PHP is not executed and 404/405/HTML is returned),
 *   uses generateGroundedReply seamlessly.
 * - On genuine server failures (HTTP >= 500 or network error), returns { ok: false, canRetry: true }
 *   so the user sees a friendly error with a Retry button.
 */
export async function sendChatMessage(message, history = []) {
  const trimmed = (message || '').trim();
  if (!trimmed) {
    return {
      ok: false,
      canRetry: false,
      reply: 'Please enter a message so I can help you.'
    };
  }

  try {
    const res = await fetch(siteConfig.api.chatEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: trimmed,
        history: history.map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.text
        }))
      })
    });

    const contentType = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
    const isJson = contentType.includes('application/json');

    // Static host / Vite dev server fallback (no PHP interpreter)
    if (res.status === 404 || res.status === 405 || (res.ok && !isJson)) {
      return {
        ok: true,
        canRetry: false,
        reply: generateGroundedReply(trimmed, history)
      };
    }

    const data = await res.json().catch(() => null);

    if (res.ok && data && data.ok && data.reply) {
      return {
        ok: true,
        canRetry: false,
        reply: data.reply
      };
    }

    return {
      ok: false,
      canRetry: true,
      reply:
        (data && data.message) ||
        `I could not reach the assistant service right now. Please try again or reach us on WhatsApp at ${siteConfig.phoneDisplay}.`
    };
  } catch {
    return {
      ok: false,
      canRetry: true,
      reply: `I could not reach the assistant service right now. Please try again or reach us on WhatsApp at ${siteConfig.phoneDisplay}.`
    };
  }
}
