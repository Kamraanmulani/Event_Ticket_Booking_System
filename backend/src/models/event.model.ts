import { InferSchemaType, Schema, model } from 'mongoose';

export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

const eventSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: { type: String, enum: EVENT_CATEGORIES, required: true },
    dateTime: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    // Whole numbers only: a half seat makes no sense and would break the seat arithmetic.
    seatsAvailable: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: 'seatsAvailable must be a whole number' },
    },
    // Seats held by bookings, including ones still being saved. It blocks deletion.
    seatsBooked: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type Event = InferSchemaType<typeof eventSchema>;
export const EventModel = model('Event', eventSchema);
