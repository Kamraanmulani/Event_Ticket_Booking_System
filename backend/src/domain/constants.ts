// Domain vocabulary, kept apart from Mongoose so validation and services do not depend on models.

export const USER_ROLES = ['USER', 'ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const BOOKING_STATUSES = ['confirmed', 'cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
