import { siteConfig } from '../config/siteConfig';

export function getLocalTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildGeneralWhatsAppUrl(customText) {
  const text = customText || siteConfig.whatsappDefaultGreeting;
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppOrderMessage(cartItems, customer) {
  const lines = [
    'Hello Chockie Ganache!',
    '',
    'I would like to place an order enquiry.',
    '',
    'CUSTOMER DETAILS',
    `Name: ${customer.name.trim()}`,
    `Mobile: ${customer.phone.trim()}`
  ];

  if (customer.email && customer.email.trim()) {
    lines.push(`Email: ${customer.email.trim()}`);
  }

  lines.push(`Order Type: ${customer.orderType}`);

  if (customer.orderType === 'Delivery') {
    const addrParts = [
      customer.houseNo,
      customer.street,
      customer.city,
      customer.state,
      customer.pinCode ? `PIN: ${customer.pinCode.trim()}` : ''
    ]
      .map((s) => (s || '').trim())
      .filter(Boolean);

    if (addrParts.length > 0) {
      lines.push(`Delivery Address: ${addrParts.join(', ')}`);
    }
  }

  if (customer.preferredDate && customer.preferredDate.trim()) {
    lines.push(`Delivery Date: ${customer.preferredDate.trim()}`);
  }

  lines.push('', 'ORDER DETAILS', '');

  cartItems.forEach((item, index) => {
    const variantLabel = item.variant ? ` (${item.variant})` : '';
    lines.push(`${index + 1}. ${item.name}${variantLabel}`);
    lines.push(`Quantity: ${item.qty}`);
    lines.push('');
  });

  lines.push('Additional Instructions:');
  lines.push(
    customer.notes && customer.notes.trim()
      ? customer.notes.trim()
      : 'Please share pricing, availability, and order confirmation details.'
  );
  lines.push('', 'Thank you!');

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(cartItems, customer) {
  const message = buildWhatsAppOrderMessage(cartItems, customer);
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
