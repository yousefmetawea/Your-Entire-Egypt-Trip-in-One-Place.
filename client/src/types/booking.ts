import type { PlaceId } from './catalog';
import type { IsoDate, IsoDateTime } from './common';
import type { TripId } from './trip';
import type { UserId } from './user';

export type BookingRequestId = string;

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export type BookingRequestKind = 'airport-transfer' | 'guided-tour';

export interface BookingStatusChange {
  status: BookingStatus;
  changedAt: IsoDateTime;
  note?: string;
}

export interface AirportTransferDetails {
  pickupLocation: string;
  dropoffLocation: string;
  date: IsoDate;
  time: string;
  passengers: number;
  flightNumber?: string;
  /** Which transport option was requested. Missing on requests made before this existed (airport transfers). */
  transportOptionId?: string;
  serviceName?: string;
  notes?: string;
}

export interface GuidedTourDetails {
  placeId: PlaceId;
  date: IsoDate;
  time: string;
  groupSize: number;
  notes?: string;
}

export interface BookingContact {
  name: string;
  phone: string;
  email?: string;
}

interface BookingRequestBase {
  id: BookingRequestId;
  /** Short code the customer quotes, e.g. EG-7K2M9Q. */
  /** Missing on requests created before reference codes existed. */
  referenceCode?: string;
  /** null for guest requests (no account). */
  userId: UserId | null;
  /** Missing on requests created before contact details existed. */
  contact?: BookingContact;
  tripId: TripId | null;
  status: BookingStatus;
  createdAt: IsoDateTime;
  statusHistory: BookingStatusChange[];
}

export interface AirportTransferBookingRequest extends BookingRequestBase {
  kind: 'airport-transfer';
  details: AirportTransferDetails;
}

export interface GuidedTourBookingRequest extends BookingRequestBase {
  kind: 'guided-tour';
  details: GuidedTourDetails;
}

export type BookingRequest = AirportTransferBookingRequest | GuidedTourBookingRequest;
