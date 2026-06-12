/**
 * Shared Type Definitions for the Media & Production Marketplace
 */

export type UserRole = "customer" | "studio_owner" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string; // Stored securely on the backend
  role: UserRole;
  location: string;
}

export interface Studio {
  id: string;
  owner_id: string;
  studio_name: string;
  owner_name: string;
  description: string;
  address: string;
  rating: number;
  rating_count: number;
  experience_years: number;
  profile_image: string;
  category: string; // Key category like 'Photography', 'Videography', 'Wedding', etc.
  is_verified: boolean; // Managed by Admin
  verification_document?: string;
  subscription_plan: "free" | "premium";
  featured: boolean;
}

export interface ServicePackage {
  id: string;
  studio_id: string;
  category: string;
  package_name: string; // 'Basic', 'Premium', or custom
  price: number;
  duration: string; // e.g., '1 Day (8 hours)', '4 Hours'
  description: string;
  included_services: string[]; // e.g., ['1 Lead Photographer', 'Drone', '4K Reel']
}

export interface PortfolioItem {
  id: string;
  studio_id: string;
  media_url: string;
  media_type: "photo" | "video" | "reel";
  title?: string;
}

export interface Booking {
  id: string;
  customer_id: string;
  customer_name: string;
  studio_id: string;
  studio_name: string;
  service_id: string;
  package_name: string;
  price: number;
  commission: number; // 10%
  booking_date: string; // 'YYYY-MM-DD'
  location: string;
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
  payment_status: "unpaid" | "paid";
  additional_requirements?: string;
  transaction_id?: string;
  created_at: string;
}

export interface Review {
  id: string;
  customer_id: string;
  customer_name: string;
  studio_id: string;
  rating: number; // 1 to 5
  comment: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  image_url?: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: "booking" | "payment" | "chat" | "info";
  read: boolean;
  created_at: string;
}
