import { VOUCHERS } from '../data/catalog.js';

/**
 * Computes order totals, shipping fee, and voucher discount uniformly for Cart & Checkout.
 */
export function calculateOrderTotals(items, voucherCode = '', deliverySpeed = 'standard') {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  if (items.length === 0) {
    return {
      subtotal: 0,
      shipping: 0,
      discount: 0,
      total: 0,
      totalItems: 0,
      appliedVoucher: null,
      voucherError: '',
    };
  }

  const allFreeShip = items.every((item) => item.freeShipping);
  let shipping = allFreeShip || subtotal >= 2500 ? 0 : 149;
  if (deliverySpeed === 'express') {
    shipping += 150;
  }

  let discount = 0;
  let appliedVoucher = null;
  let voucherError = '';

  const cleanCode = voucherCode.trim().toUpperCase();
  if (cleanCode) {
    const voucher = VOUCHERS.find((v) => v.code === cleanCode);
    if (!voucher) {
      voucherError = 'Invalid voucher code. Try DARAZ10, SAVE500, or FREESHIP.';
    } else if (subtotal < voucher.minSpend) {
      voucherError = `Minimum spend of Rs. ${voucher.minSpend.toLocaleString('en-PK')} required for ${voucher.code}.`;
    } else {
      appliedVoucher = voucher;
      if (voucher.type === 'percent') {
        discount = Math.min(Math.round((subtotal * voucher.value) / 100), voucher.maxDiscount);
      } else if (voucher.type === 'flat') {
        discount = voucher.value;
      } else if (voucher.type === 'shipping') {
        discount = Math.min(shipping, voucher.maxDiscount);
      }
    }
  }

  const total = Math.max(0, subtotal + shipping - discount);

  return {
    subtotal,
    shipping,
    discount,
    total,
    totalItems,
    appliedVoucher,
    voucherError,
  };
}
