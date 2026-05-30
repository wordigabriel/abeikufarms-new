export interface Product {
  id: string;
  name: string;
  category: 'Vegetables' | 'Fruits' | 'Tubers' | 'Grains' | 'Poultry' | 'Livestock';
  price: number; // in GHS
  stock: number;
  unit: string; // e.g. "kg", "crate", "tuber", "bag"
  description: string;
  image: string;
  rating: number;
  featured: boolean;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  gps: string;
  deliveryOption: 'delivery' | 'pickup';
  paymentMethod: 'MTN Mobile Money' | 'Telecel Cash' | 'AirtelTigo Money' | 'Card payment';
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: 'Pending' | 'Processing' | 'Out for Delivery' | 'Delivered';
  createdAt: string;
  userId?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  gps?: string;
  role: 'customer' | 'admin';
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
}
