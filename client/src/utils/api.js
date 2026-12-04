export function formatINR(amount) {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN')}`;
}

export function buildWhatsAppUrl(whatsappNumber, { product, selectedColor, productUrl, customMessage } = {}) {
  const cleanNumber = String(whatsappNumber || '919876543210').replace(/\D/g, '');
  let message = '';

  if (product) {
    const url = productUrl || (typeof window !== 'undefined' ? window.location.href : '');
    const colorPart = selectedColor ? `\nPreferred Colour: ${selectedColor}` : '';
    message =
      `Namaste Aarna Silks,\nI would like to enquire about ordering this saree:\n\n` +
      `Product: ${product.name}\n` +
      `Price: ${formatINR(product.price)}${colorPart}\n` +
      `Product Link: ${url}\n\n` +
      `${customMessage || 'Please share availability and prepaid payment details.'}`;
  } else {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    message =
      customMessage ||
      `Namaste Aarna Silks, I would like assistance choosing a saree from your collection.\nPage: ${url}`;
  }

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export async function apiRequest(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      };

  const response = await fetch(url, {
    credentials: 'include',
    ...options,
    headers
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const err = new Error(data?.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}
