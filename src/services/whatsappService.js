import { siteConfig } from '../config/siteConfig';
import { products } from '../data/products';

export function getLocalTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateOrderReference() {
  const datePart = getLocalTodayISO().replace(/-/g, '');
  const randPart = String(Math.floor(1000 + Math.random() * 9000));
  return `CG-${datePart}-${randPart}`;
}

export function buildGeneralWhatsAppUrl(customText) {
  const text = customText || siteConfig.whatsappDefaultGreeting;
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppOrderMessage(cartItems, customer, orderRef) {
  const reference = orderRef || generateOrderReference();
  const orderDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const addrParts =
    customer.orderType === 'Delivery'
      ? [
          customer.houseNo,
          customer.street,
          customer.city,
          customer.state,
          customer.pinCode ? `PIN: ${customer.pinCode.trim()}` : ''
        ]
          .map((s) => (s || '').trim())
          .filter(Boolean)
      : [];

  const addressLine =
    customer.orderType === 'Pickup'
      ? 'Store Pickup (Balaji Layout, Tata Nagar Circle, Bangalore - 560094)'
      : addrParts.join(', ') || 'Not provided';

  const preferredDate =
    customer.preferredDate && customer.preferredDate.trim()
      ? customer.preferredDate.trim()
      : 'To be confirmed';

  const instructions = customer.notes && customer.notes.trim() ? customer.notes.trim() : '';

  const lines = [
    'NEW ORDER ENQUIRY – CHOCKIE GANACHE',
    '',
    'ORDER DETAILS',
    `Order Reference: ${reference}`,
    `Order Date: ${orderDate}`,
    '',
    'CUSTOMER DETAILS',
    `Customer Name: ${customer.name.trim()}`,
    `Mobile Number: ${customer.phone.trim()}`,
    `Delivery Address: ${addressLine}`,
    `Preferred Delivery Date: ${preferredDate}`
  ];

  if (instructions) {
    lines.push(`Delivery Instructions: ${instructions}`);
  }

  lines.push('', 'PRODUCT DETAILS');

  let totalQty = 0;
  cartItems.forEach((item) => {
    const qty = Number(item.qty) || 1;
    totalQty += qty;
    const matched = products.find((p) => p.id === item.id);
    const categoryName =
      item.categoryLabel || (matched && matched.categoryLabel) || item.category || 'Confectionery';

    lines.push(`Product Name: ${item.name}`);
    lines.push(`Category: ${categoryName}`);
    lines.push(`Quantity: ${qty}`);
    if (item.variant) {
      lines.push(`Selected Variant: ${item.variant}`);
    }
    lines.push('');
  });

  lines.push('ORDER SUMMARY');
  lines.push(`Total Number of Items: ${totalQty}`);
  lines.push('');
  lines.push('Customer Message:');
  lines.push(
    instructions || 'Please confirm product availability and final pricing.'
  );
  lines.push('');
  lines.push('Please contact the customer to confirm product availability, final pricing and order acceptance.');
  lines.push('');
  lines.push('Thank you!');
  lines.push('Chockie Ganache Website');

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(cartItems, customer, orderRef) {
  const message = buildWhatsAppOrderMessage(cartItems, customer, orderRef);
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
