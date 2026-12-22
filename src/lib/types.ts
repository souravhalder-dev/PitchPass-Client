export type Role = "PLAYER" | "OWNER" | "ADMIN";

export type SportType =
  | "FOOTBALL"
  | "CRICKET"
  | "BADMINTON"
  | "TENNIS"
  | "BASKETBALL"
  | "PADEL";

export type BookingStatus =
  | "PENDING"
  | "PAID"
  | "APPROVED"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl: string | null;
  phone: string | null;
  isBlocked: boolean;
  createdAt?: string;
  _count?: {
    turfs: number;
    bookings: number;
  };
}

export interface Turf {
  id: string;
  ownerId: string;
  owner?: {
    id: string;
    name: string;
    email?: string;
    phone?: string | null;
    avatarUrl?: string | null;
  };
  name: string;
  description: string;
  sportType: SportType;
  address: string;
  city: string;
  pricePerHour: number;
  openTime: string;
  closeTime: string;
  amenities: string[];
  images: string[];
  surfaceType: string;
  capacity: number;
  rating: number;
  isActive: boolean;
  createdAt: string;
  _count?: {
    bookings: number;
  };
}

export interface Payment {
  id: string;
  bookingId: string;
  playerId: string;
  stripeSessionId: string | null;
  stripePaymentId: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paidAt: string | null;
  createdAt: string;
  player?: {
    id: string;
    name: string;
    email: string;
  };
  booking?: {
    id: string;
    bookingDate: string;
    startTime: string;
    endTime: string;
    status: BookingStatus;
    turf?: {
      id: string;
      name: string;
      city: string;
      sportType: SportType;
    };
  };
}

export interface Booking {
  id: string;
  turfId: string;
  playerId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  durationHrs: number;
  totalAmount: number;
  status: BookingStatus;
  notes: string | null;
  createdAt: string;
  turf: {
    id: string;
    name: string;
    sportType: SportType;
    city: string;
    address: string;
    pricePerHour?: number;
    images: string[];
    ownerId?: string;
    owner?: {
      id: string;
      name: string;
      email: string;
    };
  };
  player: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    avatarUrl?: string | null;
  };
  payment: Payment | null;
}

export interface AvailabilitySlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  status: BookingStatus | null;
  price: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  code?: string;
  errors?: Record<string, string[]>;
}
