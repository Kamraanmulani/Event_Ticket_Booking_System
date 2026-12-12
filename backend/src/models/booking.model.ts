import { InferSchemaType, Schema, model } from 'mongoose';

export const BOOKING_STATUSES = ['confirmed', 'cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

const bookingSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  tickets: {
    type: Number,
    required: true,
    min: 1,
    validate: { validator: Number.isInteger, message: 'tickets must be a whole number' },
  },
  // Snapshot of price x tickets at booking time, so later price edits do not change old bookings.
  totalPrice: { type: Number, required: true, min: 0 },
  bookedAt: { type: Date, required: true, default: Date.now },
  status: { type: String, enum: BOOKING_STATUSES, default: 'confirmed' },
  cancelledAt: { type: Date },
});

export type Booking = InferSchemaType<typeof bookingSchema>;
export const BookingModel = model('Booking', bookingSchema);
