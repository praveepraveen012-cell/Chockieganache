import { siteConfig } from '../config/siteConfig';

/**
 * Sends a conversational turn (message + prior history) to the secure backend AI endpoint.
 * Never exposes API keys in the browser. Handles unconfigured or offline backends gracefully.
 */
export async function sendChatMessage(message, history = []) {
  const trimmed = (message || '').trim();
  if (!trimmed) {
    return {
      ok: false,
      configured: true,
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

    const data = await res.json().catch(() => null);

    if (res.ok && data && data.ok && data.reply) {
      return {
        ok: true,
        configured: true,
        reply: data.reply
      };
    }

    if (data && data.configured === false) {
      return {
        ok: false,
        configured: false,
        reply:
          data.message ||
          `The AI assistant requires server-side API key configuration. In the meantime, you can reach our team directly on WhatsApp at ${siteConfig.phoneDisplay}.`
      };
    }

    return {
      ok: false,
      configured: true,
      reply:
        (data && data.message) ||
        `I could not reach the assistant service right now. Please try again or message us on WhatsApp at ${siteConfig.phoneDisplay}.`
    };
  } catch {
    return {
      ok: false,
      configured: false,
      reply: `The AI assistant backend (${siteConfig.api.chatEndpoint}) is currently unavailable or not configured in this environment. For immediate help, please chat with us on WhatsApp at ${siteConfig.phoneDisplay}.`
    };
  }
}
