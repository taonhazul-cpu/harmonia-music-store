import { Injectable, signal, computed, effect } from '@angular/core';
import { Product, CartItem } from '../models/music.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly STORAGE_KEY = 'harmonia_cart';

  // Signals
  readonly items = signal<CartItem[]>(this.loadCartFromStorage());
  readonly couponCode = signal<string>('');
  readonly discountPercentage = signal<number>(0);
  readonly fixedDiscount = signal<number>(0);

  // Computeds
  readonly totalItems = computed(() => {
    return this.items().reduce((sum, item) => sum + item.quantity, 0);
  });

  readonly subtotal = computed(() => {
    return this.items().reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  });

  readonly discountAmount = computed(() => {
    const sub = this.subtotal();
    const percentDisc = Math.round(sub * (this.discountPercentage() / 100));
    const totalDisc = percentDisc + this.fixedDiscount();
    return Math.min(totalDisc, sub);
  });

  readonly shippingFee = computed(() => {
    const sub = this.subtotal();
    if (sub === 0) return 0;
    if (this.couponCode().toUpperCase() === 'FREESHIP') return 0;
    return sub >= 5000000 ? 0 : 50000;
  });

  readonly grandTotal = computed(() => {
    const sub = this.subtotal();
    if (sub === 0) return 0;
    return Math.max(0, sub - this.discountAmount() + this.shippingFee());
  });

  constructor() {
    // Sync to storage on item changes
    effect(() => {
      const current = this.items();
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem(this.STORAGE_KEY, JSON.stringify(current));
        }
      } catch (e) {
        console.error('Failed to save cart to localStorage', e);
      }
    });
  }

  private loadCartFromStorage(): CartItem[] {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = localStorage.getItem(this.STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      }
    } catch (e) {
      console.error('Failed to load cart from localStorage', e);
    }
    return [];
  }

  addToCart(product: Product, quantity = 1): void {
    const current = this.items();
    const existingIndex = current.findIndex(item => item.product.id === product.id);

    if (existingIndex > -1) {
      const updated = [...current];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updated[existingIndex].quantity + quantity
      };
      this.items.set(updated);
    } else {
      this.items.set([...current, { product, quantity }]);
    }
  }

  updateQuantity(productId: number | string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    const current = this.items();
    const updated = current.map(item =>
      item.product.id === productId ? { ...item, quantity } : item
    );
    this.items.set(updated);
  }

  removeFromCart(productId: number | string): void {
    const filtered = this.items().filter(item => item.product.id !== productId);
    this.items.set(filtered);
  }

  clearCart(): void {
    this.items.set([]);
    this.couponCode.set('');
    this.discountPercentage.set(0);
    this.fixedDiscount.set(0);
  }

  applyCoupon(code: string): { success: boolean; message: string } {
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode) {
      return { success: false, message: 'Vui lòng nhập mã giảm giá' };
    }

    if (cleanCode === 'HARMONIA10') {
      this.couponCode.set(cleanCode);
      this.discountPercentage.set(10);
      this.fixedDiscount.set(0);
      return { success: true, message: 'Áp dụng thành công mã giảm giá 10%!' };
    } else if (cleanCode === 'FREESHIP') {
      this.couponCode.set(cleanCode);
      this.discountPercentage.set(0);
      this.fixedDiscount.set(0);
      return { success: true, message: 'Đã kích hoạt Miễn phí vận chuyển toàn quốc!' };
    } else if (cleanCode === 'VIP500') {
      this.couponCode.set(cleanCode);
      this.discountPercentage.set(0);
      this.fixedDiscount.set(500000);
      return { success: true, message: 'Áp dụng giảm ngay 500.000 ₫ cho hóa đơn!' };
    } else {
      return { success: false, message: 'Mã giảm giá không hợp lệ hoặc đã hết hạn' };
    }
  }

  formatPrice(amount?: number | null): string {
    if (amount === undefined || amount === null || isNaN(amount)) return '0 ₫';
    return amount.toLocaleString('vi-VN') + ' ₫';
  }
}
