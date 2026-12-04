// ROOM-7: TC1, TC2, TC3, TC4, TC5, TC6, TC7, TC8, TC9, TC10, TC11, TC12, TC13
import { describe, expect, it } from 'vitest';
import { BookingError, createBookings, ROOMS, type BookingRequest } from '../src/bookings';

/** A time on 2 March 2026, in UTC. */
const at = (time: string) => new Date(`2026-03-02T${time}:00Z`);

/** A valid request for Atlas by ada at 09:00 for an hour, with the given fields changed. */
const request = (changes: Partial<BookingRequest> = {}): BookingRequest => ({
  room: 'Atlas',
  owner: 'ada',
  start: at('09:00'),
  minutes: 60,
  ...changes,
});

/** Expects the promise to reject with a BookingError carrying exactly this message. */
async function expectRefusal(promise: Promise<unknown>, message: string): Promise<void> {
  const error: unknown = await promise.then(
    () => undefined,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(BookingError);
  expect(error).toHaveProperty('message', message);
}

const NOT_ON_THE_HALF_HOUR = 'A booking starts on the hour or the half hour.';
const BAD_LENGTH = 'A booking lasts from 30 minutes to 4 hours, in steps of 30 minutes.';
const NOT_THE_OWNER = 'Only the person who made a booking can cancel it.';

describe('book: what a booking must name', () => {
  it('books each of the rooms Atlas, Borealis and Cosmos', async () => {
    const bookings = createBookings();

    const booked = [];
    for (const room of ROOMS) {
      booked.push(await bookings.book(request({ room })));
    }

    expect(ROOMS).toStrictEqual(['Atlas', 'Borealis', 'Cosmos']);
    expect(booked).toStrictEqual([
      { id: 1, room: 'Atlas', owner: 'ada', start: at('09:00'), end: at('10:00') },
      { id: 2, room: 'Borealis', owner: 'ada', start: at('09:00'), end: at('10:00') },
      { id: 3, room: 'Cosmos', owner: 'ada', start: at('09:00'), end: at('10:00') },
    ]);
  });

  describe('rejects a room that is not Atlas, Borealis or Cosmos, naming it', () => {
    it.each(['Zenith', '', 'atlas'])('room %j', async (room) => {
      const bookings = createBookings();

      await expectRefusal(bookings.book(request({ room })), `There is no room called "${room}".`);
      for (const known of ROOMS) {
        expect(await bookings.list(known)).toStrictEqual([]);
      }
    });
  });

  describe('rejects a booking without the name of the person making it', () => {
    it.each(['', '   '])('owner %j', async (owner) => {
      const bookings = createBookings();

      await expectRefusal(bookings.book(request({ owner })), 'A booking needs the name of the person making it.');
      expect(await bookings.list('Atlas')).toStrictEqual([]);
    });
  });
});

describe('book: when a booking starts', () => {
  describe('accepts starts on the hour or half hour UTC and rejects any other start', () => {
    it.each([
      { label: '09:30 UTC', start: at('09:30'), utc: at('09:30') },
      { label: '09:00 at +05:30 (03:30 UTC)', start: new Date('2026-03-02T09:00:00+05:30'), utc: at('03:30') },
    ])('accepts $label', async ({ start, utc }) => {
      const bookings = createBookings();

      const booking = await bookings.book(request({ start, minutes: 30 }));

      expect(booking.start).toStrictEqual(utc);
      expect(booking.end).toStrictEqual(new Date(utc.getTime() + 30 * 60_000));
    });

    it.each([
      { label: '09:15 UTC', start: at('09:15') },
      { label: '09:00:30 UTC', start: new Date('2026-03-02T09:00:30Z') },
      { label: '09:00 at +05:45 (03:15 UTC)', start: new Date('2026-03-02T09:00:00+05:45') },
      { label: 'an invalid date', start: new Date('not a date') },
    ])('rejects $label', async ({ start }) => {
      const bookings = createBookings();

      await expectRefusal(bookings.book(request({ start })), NOT_ON_THE_HALF_HOUR);
      expect(await bookings.list('Atlas')).toStrictEqual([]);
    });
  });
});

describe('book: how long a booking lasts', () => {
  describe('accepts lengths from 30 minutes to 4 hours in 30-minute steps', () => {
    it.each([
      { minutes: 30, end: at('09:30') },
      { minutes: 90, end: at('10:30') },
      { minutes: 240, end: at('13:00') },
    ])('$minutes minutes', async ({ minutes, end }) => {
      const bookings = createBookings();

      const booking = await bookings.book(request({ minutes }));

      expect(booking).toStrictEqual({ id: 1, room: 'Atlas', owner: 'ada', start: at('09:00'), end });
    });
  });

  describe('rejects lengths under 30 minutes, over 4 hours or off the 30-minute step', () => {
    it.each([0, -30, 15, 45, 270, 60.5])('%d minutes', async (minutes) => {
      const bookings = createBookings();

      await expectRefusal(bookings.book(request({ minutes })), BAD_LENGTH);
      expect(await bookings.list('Atlas')).toStrictEqual([]);
    });
  });
});

describe('book: clashes', () => {
  describe('rejects a booking that overlaps another booking of the same room', () => {
    it.each([
      { label: 'overlapping its start', start: '09:30', minutes: 60 },
      { label: 'overlapping its end', start: '11:30', minutes: 60 },
      { label: 'inside it', start: '10:30', minutes: 30 },
      { label: 'around it', start: '09:00', minutes: 240 },
      { label: 'at the same time', start: '10:00', minutes: 120 },
    ])('$label', async ({ start, minutes }) => {
      const bookings = createBookings();
      const first = await bookings.book(request({ start: at('10:00'), minutes: 120 }));

      await expectRefusal(
        bookings.book(request({ owner: 'grace', start: at(start), minutes })),
        'Atlas is already booked from 2026-03-02T10:00:00.000Z.',
      );
      expect(await bookings.list('Atlas')).toStrictEqual([first]);
    });
  });

  it('books different rooms for the same time', async () => {
    const bookings = createBookings();

    const booked = [];
    for (const room of ROOMS) {
      booked.push(await bookings.book(request({ room, start: at('10:00'), minutes: 120 })));
    }

    expect(await bookings.list('Atlas')).toStrictEqual([booked[0]]);
    expect(await bookings.list('Borealis')).toStrictEqual([booked[1]]);
    expect(await bookings.list('Cosmos')).toStrictEqual([booked[2]]);
    expect(booked.map((b) => b.room)).toStrictEqual(['Atlas', 'Borealis', 'Cosmos']);
  });

  it('books a room starting exactly when another booking of it ends', async () => {
    const bookings = createBookings();
    const middle = await bookings.book(request({ start: at('10:00'), minutes: 60 }));

    const after = await bookings.book(request({ owner: 'grace', start: at('11:00'), minutes: 60 }));
    const before = await bookings.book(request({ owner: 'grace', start: at('09:00'), minutes: 60 }));

    expect(after).toStrictEqual({ id: 2, room: 'Atlas', owner: 'grace', start: at('11:00'), end: at('12:00') });
    expect(before).toStrictEqual({ id: 3, room: 'Atlas', owner: 'grace', start: at('09:00'), end: at('10:00') });
    expect(await bookings.list('Atlas')).toStrictEqual([before, middle, after]);
  });
});

describe('list', () => {
  it("lists a room's bookings by start time", async () => {
    const bookings = createBookings();
    const two = await bookings.book(request({ start: at('14:00') }));
    const nine = await bookings.book(request({ start: at('09:00') }));
    const eleven = await bookings.book(request({ start: at('11:00') }));
    await bookings.book(request({ room: 'Borealis', start: at('08:00') }));

    const listed = await bookings.list('Atlas');

    expect(listed).toStrictEqual([nine, eleven, two]);
  });
});

describe('cancel', () => {
  it('lets the person who made a booking cancel it, freeing its time', async () => {
    const bookings = createBookings();
    const cancelled = await bookings.book(request({ start: at('10:00') }));
    const kept = await bookings.book(request({ owner: 'grace', start: at('12:00') }));

    await bookings.cancel(cancelled.id, 'ada');

    expect(await bookings.list('Atlas')).toStrictEqual([kept]);
    const rebooked = await bookings.book(request({ owner: 'grace', start: at('10:00') }));
    expect(rebooked).toStrictEqual({ id: 3, room: 'Atlas', owner: 'grace', start: at('10:00'), end: at('11:00') });
  });

  it('rejects cancelling by anyone but the person who made the booking', async () => {
    const bookings = createBookings();
    const booking = await bookings.book(request({ start: at('10:00') }));

    await expectRefusal(bookings.cancel(booking.id, 'grace'), NOT_THE_OWNER);

    expect(await bookings.list('Atlas')).toStrictEqual([booking]);
    await expectRefusal(
      bookings.book(request({ owner: 'grace', start: at('10:00') })),
      'Atlas is already booked from 2026-03-02T10:00:00.000Z.',
    );
  });

  it('rejects cancelling a booking that does not exist', async () => {
    const bookings = createBookings();
    const booking = await bookings.book(request());

    await expectRefusal(bookings.cancel(99, 'ada'), 'There is no booking 99.');
    expect(await bookings.list('Atlas')).toStrictEqual([booking]);
  });
});
