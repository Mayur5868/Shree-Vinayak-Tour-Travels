export type TravelCategory = 'Domestic' | 'International';

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  meals?: string;
  stay?: string;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  category: TravelCategory;
  region: string;
  tagline?: string;
  description: string;
  imageUrl: string;
  startingPrice: number;
  bestTimeToVisit?: string;
  weatherInfo?: string;
  currencyInfo?: string;
  visaInfo?: string;
  visaLastVerified?: string;
  featured?: boolean;
  published: boolean;
  seoTitle?: string;
  seoDescription?: string;
  updatedAt?: string;
}

export interface TourPackage {
  id: string;
  slug: string;
  title: string;
  category: TravelCategory;
  destinationId?: string;
  destinationName: string;
  featuredImage: string;
  galleryImages?: string[];
  description?: string;
  days: number;
  nights: number;
  startingPrice?: number;
  pricePerPerson: number;
  childPrice?: number;
  discountPercent?: number;
  minTravellers?: number;
  maxTravellers?: number;
  hotelCategory?: string;
  mealInfo?: string;
  transportDetails?: string;
  sightseeingInfo?: string;
  itinerary?: ItineraryDay[];
  inclusions?: string[];
  exclusions?: string[];
  termsAndConditions?: string;
  availableDates?: string[];
  advanceAmount: number;
  remainingPaymentInfo?: string;
  visaInfo?: string;
  visaLastVerified?: string;
  passportRequirements?: string;
  flightInfo?: string;
  insuranceInfo?: string;
  currencyInfo?: string;
  bestTimeToVisit?: string;
  weatherInfo?: string;
  guidelines?: string;
  featured?: boolean;
  groupTour?: boolean;
  published: boolean;
  status: 'Published' | 'Draft' | 'Archived';
  seoTitle?: string;
  seoDescription?: string;
  isDemo?: boolean;
}

export type UpcomingTourStatus =
  | 'Upcoming'
  | 'Booking Open'
  | 'Filling Fast'
  | 'Almost Full'
  | 'Sold Out'
  | 'Completed'
  | 'Cancelled';

export interface UpcomingTour {
  id: string;
  slug: string;
  tourName: string;
  packageId?: string;
  destinationName: string;
  category?: TravelCategory;
  departureDate: string;
  returnDate: string;
  totalDays: number;
  pricePerPerson: number;
  totalSeats: number;
  bookedSeats: number;
  availableSeats: number;
  status: UpcomingTourStatus;
  featuredImage?: string;
  itinerary?: ItineraryDay[];
  pickupLocation?: string;
  accommodationDetails?: string;
  groupInfo?: string;
  advanceAmount: number;
  remainingPaymentDeadline?: string;
  published: boolean;
  isDemo?: boolean;
}

export type BookingStatus =
  | 'New Booking'
  | 'Enquiry Received'
  | 'Awaiting Confirmation'
  | 'Advance Pending'
  | 'Advance Paid'
  | 'Confirmed'
  | 'Payment Pending'
  | 'Completed'
  | 'Cancelled';

export interface Booking {
  id: string;
  referenceNumber: string;
  customerUid?: string;
  fullName: string;
  mobile: string;
  email: string;
  destinationName: string;
  packageId?: string;
  packageTitle: string;
  upcomingTourId?: string;
  travelDate: string;
  adults: number;
  children: number;
  infants: number;
  totalTravellers: number;
  pickupCity: string;
  specialRequirements?: string;
  preferredContact: 'WhatsApp' | 'Phone' | 'Email';
  packageTotal: number;
  advanceAmount: number;
  remainingBalance: number;
  paymentDueDate?: string;
  paymentVerified: boolean;
  transactionRef?: string;
  paymentReceiptName?: string;
  status: BookingStatus;
  adminNotes?: string;
  createdAt?: unknown;
}

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Interested'
  | 'Quotation Sent'
  | 'Follow-up Required'
  | 'Converted'
  | 'Not Interested'
  | 'Closed';

export interface Enquiry {
  id: string;
  enquiryId: string;
  customerUid?: string;
  travelScope: TravelCategory;
  destination: string;
  startingCity: string;
  startDate: string;
  endDate?: string;
  flexibleDates?: boolean;
  adults: number;
  children?: number;
  infants?: number;
  groupType: 'Family' | 'Couple' | 'Friends' | 'Solo' | 'Corporate';
  budgetPerPerson?: number;
  totalBudget?: number;
  budgetTier: 'Economy' | 'Standard' | 'Premium' | 'Luxury';
  hotelCategory?: string;
  transportPreference?: string;
  mealsPreference?: string;
  sightseeingPreference?: string;
  adventureActivities?: boolean;
  honeymoonArrangements?: boolean;
  specialRequests?: string;
  customerName: string;
  mobile: string;
  whatsapp?: string;
  email: string;
  message?: string;
  assignedStaff?: string;
  followUpDate?: string;
  status: EnquiryStatus;
  internalNotes?: string;
  convertedBookingId?: string;
  createdAt?: unknown;
}

export interface CustomerRecord {
  id: string;
  name: string;
  mobile: string;
  whatsapp?: string;
  email: string;
  city?: string;
  totalBookings?: number;
  notes?: string;
  createdAt?: unknown;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  packageTitle: string;
  destinationName: string;
  rating: number;
  title: string;
  description: string;
  approved: boolean;
  featured: boolean;
  createdAt?: unknown;
}

export interface BlogArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  tags?: string[];
  author: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  relatedPackageIds?: string[];
  seoTitle?: string;
  seoDescription?: string;
  published: boolean;
  publishedAt: string;
}

export interface OfferItem {
  id: string;
  title: string;
  code: string;
  discountText: string;
  description: string;
  validUntil: string;
  scope?: string;
  active: boolean;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  order: number;
  published: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  destinationName: string;
  category: string;
  imageUrl: string;
  caption?: string;
  published: boolean;
}

export interface WebsiteSettings {
  companyName: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  location: string;
  officeAddress?: string;
  heroHeadline?: string;
  heroSubtitle?: string;
  aboutContent?: string;
  paymentInstructions?: string;
  upiId?: string;
  bankDetails?: string;
  razorpayEnabled?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  gaMeasurementId?: string;
}

export interface EmailTemplate {
  id: string;
  key: string;
  name: string;
  subject: string;
  body: string;
}

export interface AdminUser {
  id: string;
  uid: string;
  email: string;
  name: string;
  role: 'Super Admin' | 'Tour Manager' | 'Sales Executive' | 'Content Editor';
  active: boolean;
  createdAt?: unknown;
}

export interface AuditLog {
  id: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  createdAt?: unknown;
}
