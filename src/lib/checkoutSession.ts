export const CHECKOUT_STORAGE_KEYS = Object.freeze({
  token: "lebaszir_checkout_token",
  discount: "lebaszir_applied_discount",
  legacyTotals: "lebaszir_checkout_totals",
  selectedAddress: "lebaszir_checkout_address",
  shippingSelection: "lebaszir_checkout_shipping",
  discreetShipping: "lebaszir_checkout_discreet",
});

export function getOrCreateCheckoutToken(): string {
  const existing = window.sessionStorage.getItem(CHECKOUT_STORAGE_KEYS.token);
  if (existing) return existing;
  const token = crypto.randomUUID();
  window.sessionStorage.setItem(CHECKOUT_STORAGE_KEYS.token, token);
  return token;
}

export function clearCheckoutAttempt(): void {
  window.sessionStorage.removeItem(CHECKOUT_STORAGE_KEYS.token);
}

export function clearCompletedCheckoutStorage(): void {
  clearCheckoutAttempt();
  window.localStorage.removeItem(CHECKOUT_STORAGE_KEYS.discount);
  window.localStorage.removeItem(CHECKOUT_STORAGE_KEYS.legacyTotals);
}

/** Remove every browser-side checkout artifact before an account boundary. */
export function clearCheckoutStorageForLogout(): void {
  clearCompletedCheckoutStorage();
  window.localStorage.removeItem(CHECKOUT_STORAGE_KEYS.selectedAddress);
  window.localStorage.removeItem(CHECKOUT_STORAGE_KEYS.shippingSelection);
  window.localStorage.removeItem(CHECKOUT_STORAGE_KEYS.discreetShipping);
}
