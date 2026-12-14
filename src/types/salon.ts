export type NavSection =
  | 'dashboard'
  | 'services'
  | 'categories'
  | 'offers'
  | 'appointments'
  | 'timeslots'
  | 'customers'
  | 'payments'
  | 'gallery'
  | 'reviews'
  | 'content'
  | 'notifications'
  | 'settings';

export interface Category {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
  visible: boolean;
}

export interface ServiceFAQ {
  question: string;
  answer: string;
}

export interface Service {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  description: string;
  price: number;
  discountedPrice: number | null;
  durationMinutes: number;
  image: string;
  benefits: string[];
  steps: string[];
  suitableFor: string;
  faqs: ServiceFAQ[];
  beforeImage: string;
  afterImage: string;
  visible: boolean;
  bookingsCount: number;
}

export type OfferStatus = 'Active' | 'Scheduled' | 'Expired';
export type DiscountType = 'percentage' | 'fixed';

export interface Offer {
  id: string;
  title: string;
  description: string;
  bannerImage: string;
  applicableServiceIds: string[];
  discountType: DiscountType;
  discountValue: number;
  originalPrice: number;
  discountedPrice: number;
  startDate: string;
  expiryDate: string;
  status: OfferStatus;
  isActive: boolean;
}

export type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
export type AppointmentPaymentStatus = 'Paid' | 'Partial' | 'Pending' | 'Refunded';

export interface Appointment {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "10:00 AM"
  advancePaid: number;
  remainingBalance: number;
  paymentStatus: AppointmentPaymentStatus;
  bookingStatus: BookingStatus;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalAppointments: number;
  totalPaid: number;
  lastAppointment: string;
  joinedDate: string;
  notes?: string;
}

export type PaymentStatus = 'Successful' | 'Pending' | 'Failed' | 'Refunded';
export type PaymentMethod = 'UPI' | 'Credit / Debit Card' | 'NetBanking' | 'Salon Counter';

export interface PaymentRecord {
  id: string;
  appointmentId: string;
  customerId: string;
  customerName: string;
  serviceName: string;
  amountPaid: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  transactionId: string;
  status: PaymentStatus;
}

export type GalleryCategory = 'Hair' | 'Skin' | 'Bridal' | 'Body Care' | 'Salon Interior';

export interface GalleryImage {
  id: string;
  title: string;
  description: string;
  category: GalleryCategory;
  imageUrl: string;
  visible: boolean;
  uploadedAt: string;
}

export type ReviewStatus = 'Approved' | 'Pending' | 'Rejected' | 'Hidden';

export interface CustomerReview {
  id: string;
  customerName: string;
  serviceName: string;
  rating: number;
  description: string;
  date: string;
  status: ReviewStatus;
  featuredOnSite: boolean;
}

export interface BlockedDate {
  id: string;
  date: string;
  reason: string;
}

export interface DisabledSlot {
  date: string; // YYYY-MM-DD
  timeSlot: string;
  reason?: string;
}

export interface WorkingDayConfig {
  day: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export interface WebsiteContent {
  heroHeadline: string;
  heroDescription: string;
  heroImage: string;
  aboutHeadline: string;
  aboutContent: string;
  address: string;
  phone: string;
  email: string;
  openingHoursSummary: string;
  whatsappNumber: string;
  instagramUrl: string;
  facebookUrl: string;
  pinterestUrl: string;
  youtubeUrl: string;
}

export type NotificationType =
  | 'new_booking'
  | 'payment_success'
  | 'cancelled_booking'
  | 'new_review'
  | 'upcoming_appointment';

export interface AdminNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetSection: NavSection;
}

export interface SalonSettings {
  adminName: string;
  adminEmail: string;
  adminRole: string;
  adminAvatar: string;
  parlourName: string;
  parlourTagline: string;
  gstNumber: string;
  currencySymbol: string;
  slotDurationMinutes: number;
  maxCapacityPerSlot: number;
  advancePaymentPercentage: number;
  cancellationNoticeHours: number;
  advanceBookingDays: number;
  autoConfirmPaidBookings: boolean;
  workingDays: WorkingDayConfig[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
