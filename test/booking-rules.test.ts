// ROOM-7: TC1, TC2, TC3, TC4, TC5, TC6, TC7, TC8, TC9, TC10, TC11, TC12
import { describe, expect, it } from 'vitest';
import { BookingError, createBookings, type BookingRequest } from '../src/bookings';
import { at } from './support/time';

/** A valid request, with the given fields changed. */
const request = (overrides: Partial<BookingRequest> = {}): BookingRequest => ({
  room: 'Atlas',
  owner: 'ada',
  start: at('10:00'),
  minutes: 60,
  ...overrides,
});

/**
 * Expects the promise to reject with a BookingError with exactly this message; `label` names the row in a
 * failure. Soft assertions, so a loop over rows reports every broken row, not just the first.
 */
async function expectRefused(promise: Promise<unknown>, message: string, label: string): Promise<void> {
  const error: unknown = await promise.then(
    () => undefined,
    (e: unknown) => e,
  );
  expect.soft(error, label).toBeInstanceOf(BookingError);
  expect.soft(error, label).toHaveProperty('message', message);
}

describe('book', () => {
  it('books each room on the hour or half hour for 30 minutes up to 4 hours', async () => {
    const bookings = createBookings();
    const cases: { request: BookingRequest; end: Date }[] = [
      { request: { room: 'Atlas', owner: 'ada', start: at('09:00'), minutes: 30 }, end: at('09:30') },
      { request: { room: 'Borealis', owner: 'grace', start: at('09:30'), minutes: 240 }, end: at('13:30') },
      // 09:00 at +05:30 is 03:30 UTC, a half hour.
      {
        request: { room: 'Cosmos', owner: 'linus', start: new Date('2026-03-02T09:00:00+05:30'), minutes: 90 },
        end: at('05:00'),
      },
    ];

    for (const { request: c, end } of cases) {
      const booking = await bookings.book(c);

      expect(booking).toMatchObject({ room: c.room, owner: c.owner, start: c.start, end });
      expect(await bookings.list(booking.room)).toStrictEqual([booking]);
    }
  });

  it('rejects a room that is not Atlas, Borealis or Cosmos', async () => {
    const bookings = createBookings();

    for (const room of ['Zenith', 'atlas']) {
      await expectRefused(bookings.book(request({ room })), `There is no room called "${room}".`, `room ${room}`);
    }
  });

  it('rejects a booking without the name of the person making it', async () => {
    const bookings = createBookings();

    for (const owner of ['', '   ']) {
      await expectRefused(
        bookings.book(request({ owner })),
        'A booking needs the name of the person making it.',
        `owner ${JSON.stringify(owner)}`,
      );
    }
  });

  it('rejects a start that is not on the hour or half hour in UTC', async () => {
    const bookings = createBookings();
    const starts = [
      { label: 'a quarter past', start: at('09:15') },
      { label: '30 seconds past the hour', start: new Date('2026-03-02T09:00:30Z') },
      { label: '1 ms past the hour', start: new Date('2026-03-02T09:00:00.001Z') },
      { label: 'on the hour at +05:45 (03:15 UTC)', start: new Date('2026-03-02T09:00:00+05:45') },
      { label: 'an invalid date', start: new Date('not a date') },
    ];

    for (const { label, start } of starts) {
      await expectRefused(bookings.book(request({ start })), 'A booking starts on the hour or the half hour.', label);
    }
  });

  it('rejects a length outside 30 minutes to 4 hours or not in 30-minute steps', async () => {
    const bookings = createBookings();

    for (const minutes of [0, -30, 15, 45, 270, 30.5]) {
      await expectRefused(
        bookings.book(request({ minutes })),
        'A booking lasts from 30 minutes to 4 hours, in steps of 30 minutes.',
        `${minutes} minutes`,
      );
    }
  });
});

describe('clashes', () => {
  it('rejects a booking that overlaps another booking of the same room', async () => {
    const bookings = createBookings();
    const first = await bookings.book(request({ start: at('10:00'), minutes: 60 }));
    const overlapping = [
      { label: 'starting before and ending inside', start: at('09:30'), minutes: 60 },
      { label: 'starting inside and ending after', start: at('10:30'), minutes: 60 },
      { label: 'inside it', start: at('10:00'), minutes: 30 },
      { label: 'around it', start: at('09:00'), minutes: 180 },
      { label: 'at the same time', start: at('10:00'), minutes: 60 },
    ];

    for (const { label, start, minutes } of overlapping) {
      await expectRefused(
        bookings.book(request({ owner: 'grace', start, minutes })),
        'Atlas is already booked from 2026-03-02T10:00:00.000Z.',
        label,
      );
    }
    expect(await bookings.list('Atlas')).toStrictEqual([first]);
  });

  it('books different rooms at the same time', async () => {
    const bookings = createBookings();

    const atlas = await bookings.book(request({ room: 'Atlas' }));
    const borealis = await bookings.book(request({ room: 'Borealis' }));
    const cosmos = await bookings.book(request({ room: 'Cosmos' }));

    expect(await bookings.list('Atlas')).toStrictEqual([atlas]);
    expect(await bookings.list('Borealis')).toStrictEqual([borealis]);
    expect(await bookings.list('Cosmos')).toStrictEqual([cosmos]);
  });

  it('books a room starting exactly when another booking ends', async () => {
    const bookings = createBookings();
    const middle = await bookings.book(request({ start: at('10:00'), minutes: 60 }));

    const after = await bookings.book(request({ owner: 'grace', start: at('11:00'), minutes: 30 }));
    const before = await bookings.book(request({ owner: 'linus', start: at('09:30'), minutes: 30 }));

    expect(after.start).toStrictEqual(middle.end);
    expect(before.end).toStrictEqual(middle.start);
    expect(await bookings.list('Atlas')).toStrictEqual([before, middle, after]);
  });
});

describe('list', () => {
  it("lists a room's bookings by start time", async () => {
    const bookings = createBookings();
    const afternoon = await bookings.book(request({ start: at('14:00') }));
    const morning = await bookings.book(request({ start: at('09:00') }));
    const midday = await bookings.book(request({ start: at('11:30') }));
    await bookings.book(request({ room: 'Borealis', start: at('08:00') }));

    expect(await bookings.list('Atlas')).toStrictEqual([morning, midday, afternoon]);
  });
});

describe('cancel', () => {
  it('cancelling by the person who made the booking frees its time', async () => {
    const bookings = createBookings();
    const booking = await bookings.book(request({ owner: 'ada' }));

    await bookings.cancel(booking.id, 'ada');

    expect(await bookings.list('Atlas')).toStrictEqual([]);
    const rebooked = await bookings.book(request({ owner: 'grace' }));
    expect(await bookings.list('Atlas')).toStrictEqual([rebooked]);
    expect(rebooked).toMatchObject({ owner: 'grace', start: booking.start, end: booking.end });
  });

  it('rejects a cancellation by someone other than the person who made the booking', async () => {
    const bookings = createBookings();
    const booking = await bookings.book(request({ owner: 'ada' }));

    await expectRefused(
      bookings.cancel(booking.id, 'grace'),
      'Only the person who made a booking can cancel it.',
      'cancel by grace',
    );
    expect(await bookings.list('Atlas')).toStrictEqual([booking]);
  });

  it('rejects cancelling a booking that does not exist', async () => {
    const bookings = createBookings();
    const booking = await bookings.book(request({ owner: 'ada' }));
    const missingId = booking.id + 98;

    await expectRefused(bookings.cancel(missingId, 'ada'), `There is no booking ${missingId}.`, `cancel ${missingId}`);
    expect(await bookings.list('Atlas')).toStrictEqual([booking]);
  });
});
