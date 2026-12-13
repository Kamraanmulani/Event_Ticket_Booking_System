import { Types } from 'mongoose';
import request from 'supertest';
import { createApp } from '../../src/app';
import { BookingModel } from '../../src/models/booking.model';
import { BookingStatus } from '../../src/domain/constants';
import { EventModel } from '../../src/models/event.model';
import { MongoEventRepository } from '../../src/repositories/event.repository';
import { bearer } from '../helpers/auth';
import { eventInput } from '../helpers/events';

const createEvent = () => EventModel.create(eventInput());

const book = (eventId: Types.ObjectId, status: BookingStatus) =>
  BookingModel.create({
    user: new Types.ObjectId(),
    event: eventId,
    tickets: 1,
    totalPrice: 49.5,
    status,
  });

const deleteEvent = (id: string, authorization = bearer('ADMIN')) =>
  request(createApp()).delete(`/api/events/${id}`).set('Authorization', authorization);

describe('DELETE /api/events/:id', () => {
  it('deletes an event without bookings and returns 204', async () => {
    const event = await createEvent();

    const response = await deleteEvent(event.id);

    expect(response.status).toBe(204);
    await expect(EventModel.countDocuments()).resolves.toBe(0);
  });

  it('returns 409 and keeps the event while it has a confirmed booking', async () => {
    const event = await createEvent();
    await book(event._id, 'confirmed');

    const response = await deleteEvent(event.id);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ code: 'EVENT_HAS_BOOKINGS', message: expect.any(String) });
    await expect(EventModel.countDocuments()).resolves.toBe(1);
  });

  it('returns 409 while a booking has taken seats but is not saved yet', async () => {
    const event = await createEvent();
    // The state in the middle of a booking request.
    await new MongoEventRepository().reserveSeats(event.id, 2, new Date());

    const response = await deleteEvent(event.id);

    expect(response.status).toBe(409);
    await expect(EventModel.countDocuments()).resolves.toBe(1);
  });

  it('can delete again once those seats are given back', async () => {
    const event = await createEvent();
    const events = new MongoEventRepository();
    await events.reserveSeats(event.id, 2, new Date());
    await events.releaseSeats(event.id, 2);

    const response = await deleteEvent(event.id);

    expect(response.status).toBe(204);
  });

  it('allows deleting when every booking is cancelled, and keeps those records', async () => {
    const event = await createEvent();
    await book(event._id, 'cancelled');

    const response = await deleteEvent(event.id);

    expect(response.status).toBe(204);
    await expect(BookingModel.countDocuments()).resolves.toBe(1);
  });

  it.each(['64b0000000000000000000ff', 'not-an-id'])(
    'returns 404 for the unknown id %s',
    async (id) => {
      const response = await deleteEvent(id);

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('EVENT_NOT_FOUND');
    },
  );

  it('returns 403 to a normal user and 401 without a token', async () => {
    const event = await createEvent();

    const asUser = await deleteEvent(event.id, bearer('USER'));
    const anonymous = await request(createApp()).delete(`/api/events/${event.id}`);

    expect(asUser.status).toBe(403);
    expect(anonymous.status).toBe(401);
    await expect(EventModel.countDocuments()).resolves.toBe(1);
  });
});
