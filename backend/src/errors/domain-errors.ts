import { ConflictError, NotFoundError, UnauthorizedError, ValidationError } from './app-error';

// Every business rule failure, with its code and message, in one place.

export const emailTakenError = () =>
  new ConflictError('An account with this email already exists', 'EMAIL_TAKEN');

export const invalidCredentialsError = () =>
  new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');

export const eventCodeTakenError = (code: string) =>
  new ConflictError(`An event with code ${code} already exists`, 'EVENT_CODE_TAKEN');

export const eventNotFoundError = () => new NotFoundError('Event not found', 'EVENT_NOT_FOUND');

export const eventInPastError = () => new ValidationError('The event date must be in the future');

export const eventHasBookingsError = () =>
  new ConflictError(
    'This event has confirmed bookings and cannot be deleted',
    'EVENT_HAS_BOOKINGS',
  );

export const eventStartedError = () =>
  new ConflictError('This event has already started', 'EVENT_ALREADY_STARTED');

export const seatsExceededError = (seatsLeft: number) =>
  new ConflictError(`Only ${seatsLeft} seats are left`, 'SEATS_EXCEEDED');

export const bookingNotFoundError = () =>
  new NotFoundError('Booking not found', 'BOOKING_NOT_FOUND');

export const alreadyCancelledError = () =>
  new ConflictError('This booking is already cancelled', 'ALREADY_CANCELLED');
