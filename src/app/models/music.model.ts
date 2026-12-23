export interface Product {
  id: number | string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  brand: string;
  price: number;
  oldPrice?: number | null;
  discount?: string | null;
  badge?: string | null;
  rating: number;
  reviews: number;
  image: string;
  gallery?: string[];
  description: string;
  specs?: Record<string, string>;
  inStock: boolean;
  stock?: number;
  sold?: number;
}

export interface Category {
  id: number | string;
  name: string;
  icon: string;
  slug: string;
  productCount?: number;
}

export interface Brand {
  id: number | string;
  name: string;
}

export interface Article {
  id: number | string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  image: string;
  date: string;
  category: string;
  categoryId: number | string;
  author: string;
  views: number;
  isFeatured?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderCustomer {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city?: string;
  notes?: string;
}

export interface OrderItem {
  id: number | string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: number | string;
  ma_don_hang: string;
  ten_nguoi_nhan: string;
  sdt: string;
  email: string;
  dia_chi: string;
  ghi_chu?: string;
  phuong_thuc_thanh_toan: string;
  trang_thai: string;
  trang_thai_thanh_toan: string;
  tong_tien: number;
  tam_tinh: number;
  phi_van_chuyen: number;
  giam_gia: number;
  ma_giam_gia?: string | null;
  ngay_tao: string;
  item_count: number;
  items?: OrderItem[];
}

export interface User {
  id: number | string;
  email: string;
  fullName: string;
  phone?: string;
  address?: string;
  gender?: 'nam' | 'nu' | 'khac' | string;
  avatar?: string;
  status?: 'active' | 'locked' | 'inactive' | string;
  role: 'admin' | 'customer';
  isAdmin: boolean;
  createdAt?: string;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  active: boolean;
}

export interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalCategories: number;
  totalRevenue: number;
  recentOrders: Order[];
}
