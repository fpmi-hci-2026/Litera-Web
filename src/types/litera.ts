export type UserRole = 'GUEST' | 'CUSTOMER' | 'WAREHOUSE_MANAGER' | 'CONTENT_MANAGER' | 'ADMIN';

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PROCESSING'
  | 'PACKED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export type PaymentMethod = 'CARD_ONLINE' | 'SBP' | 'CASH_ON_DELIVERY' | 'BONUS_POINTS';

export type PaymentStatus = 'PENDING' | 'AUTHORIZED' | 'CAPTURED' | 'FAILED' | 'REFUNDED';

export type DeliveryType = 'COURIER' | 'PICKUP_BRANCH' | 'POSTAL_SERVICE';

export type BookFormat = 'HARDCOVER' | 'PAPERBACK' | 'EBOOK' | 'AUDIOBOOK';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: UserRole;
  bonus_balance: number;
  created_at?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface AuthResponse {
  user: UserProfile;
  tokens: TokenResponse;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  city: string;
  phone?: string;
  work_hours: string;
  latitude?: number;
  longitude?: number;
  is_warehouse?: boolean;
}

export interface BranchStockSummary {
  branch_id: string;
  branch_name: string;
  available_quantity: number;
  can_pickup_today: boolean;
}

export interface BookAvailability {
  book_id: string;
  total_available: number;
  branches: BranchStockSummary[];
}

export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category_id?: string;
  price: number;
  discount_price?: number | null;
  cover_url?: string;
  preview_pdf_url?: string;
  format: BookFormat;
  rating: number;
  reviews_count?: number;
  publication_year?: number;
  pages?: number;
  // UI & seeded enrichment fields
  genre_label?: string;
  filter_tag?: 'novels' | 'translations' | 'children' | 'programming';
  availability_label?: string;
  featured?: boolean;
  special_offer?: boolean;
  cover_theme?: {
    bg: string;
    accent: string;
    text: string;
    motif: 'terracotta' | 'ochre' | 'foliage' | 'portrait' | 'ornate' | 'star' | 'silhouette' | 'code' | 'classic';
  };
}

export interface BookDetail extends Book {
  description?: string;
  author_bio?: string;
  original_language?: string;
  native_title?: string;
  native_description?: string;
  preview_pages?: string[];
  total_stock?: number;
  available_branches?: BranchStockSummary[];
}

export interface BookListResponse {
  items: Book[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface BookPreviewResponse {
  book_id: string;
  title: string;
  author: string;
  preview_pages_count: number;
  stream_url: string;
  pages?: string[];
  call_to_action?: {
    price: number;
    currency: string;
  };
}

export interface CartItemRequest {
  book_id: string;
  quantity: number;
}

export interface CartItemResponse {
  id: string;
  book: Book;
  quantity: number;
  item_total: number;
}

export interface CartResponse {
  items: CartItemResponse[];
  items_count: number;
  subtotal: number;
  discount_total: number;
  total_price: number;
}

export interface OrderCreateRequest {
  delivery_type: DeliveryType;
  branch_id?: string | null;
  delivery_address?: string | null;
  payment_method: PaymentMethod;
  contact_phone: string;
  contact_name: string;
  bonus_points_to_spend?: number;
  items: CartItemRequest[];
}

export interface OrderItem {
  id: string;
  book_id: string;
  book_title: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Order {
  id: string;
  order_number: string;
  user_id?: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  delivery_type: DeliveryType;
  branch_id?: string | null;
  delivery_address?: string | null;
  contact_phone: string;
  contact_name: string;
  items_total: number;
  delivery_cost: number;
  total_price: number;
  items: OrderItem[];
  cancel_reason?: string | null;
  created_at: string;
}

export type PageRoute = 'home' | 'about' | 'catalog' | 'book' | 'cart' | 'delivery' | 'sellers' | 'admin';

export interface BookCreateRequest {
  isbn: string;
  title: string;
  author: string;
  price: number;
  discount_price?: number | null;
  format: BookFormat;
  category_id?: string;
  publication_year?: number;
  pages?: number;
  description?: string;
}

export type BookUpdateRequest = Partial<BookCreateRequest>;

export type FilterCategoryKey = 'all' | 'novels' | 'translations' | 'children' | 'programming';
