
export interface ShoppingItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  scannedAt: number;
}

export interface ScanResult {
  name: string;
  price: number;
}

export type AppView = 'scanner' | 'cart' | 'manual';

export type Currency = 'GBP' | 'EUR' | 'USD';

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  GBP: '£',
  EUR: '€',
  USD: '$'
};
