// ROOM-7: TC1, TC2, TC3, TC4, TC5, TC6, TC7, TC8, TC9, TC10, TC11, TC12, TC13
import { describe, expect, it } from 'vitest';
import { BookingError, ROOMS, createBookings } from '../src/bookings';

/** A time on 2 March 2026, in UTC. */
const at = (time: string) => new Date(`2026-03-02T${time}:00Z`);

/** Asserts that a booking or cancellation was refused with a BookingError saying exactly why. */
async function expectRefusal(action: Promise<unknown>, reason: string): Promise<void> {
  const refusal = action.then(
    () => undefined,
    (error: unknown) => error,
  );
  await expect(refusal).resolves.toBeInstanceOf(BookingError);
  await expect(refusal).resolves.toStrictEqual(new BookingError(reason));
}

describe('book', () => {
  it('books a free room', async () => {
    const bookings = createBookings();

    const booking = await bookings.book({ room: 'Atlas', owner: 'ada', start: at('09:00'), minutes: 60 });

    expect(booking).toStrictEqual({ id: 1, room: 'Atlas', owner: 'ada', start: at('09:00'), end: at('10:00') });
  });

  it.each(ROOMS)('books each of the rooms Atlas, Borealis and Cosmos: %s', async (room) => {
    const bookings = createBookings();

    const booking = await bookings.book({ room, owner: 'ada', start: at('09:00'), minutes: 60 });

    const expected = { id: 1, room, owner: 'ada', start: at('09:00'), end: at('10:00') };
    expect(booking).toStrictEqual(expected);
    expect(await bookings.list(room)).toStrictEqual([expected]);
  });

  it.each(['Zenith', 'atlas', ''])('refuses a room that does not exist: "%s"', async (room) => {
    const bookings = createBookings();

    await expectRefusal(
      bookings.book({ room, owner: 'ada', start: at('09:00'), minutes: 60 }),
      `There is no room called "${room}".`,
    );
  });

  it.each(['', '   '])('refuses a booking without the name of the person making it: "%s"', async (owner) => {
    const bookings = createBookings();

    await expectRefusal(
      bookings.book({ room: 'Atlas', owner, start: at('09:00'), minutes: 60 }),
      'A booking needs the name of the person making it.',
    );
    expect(await bookings.list('Atlas')).toStrictEqual([]);
  });

  it('accepts starts on the hour and half hour lasting 30 minutes up to 4 hours', async () => {
    const bookings = createBookings();

    const short = await bookings.book({ room: 'Atlas', owner: 'ada', start: at('09:30'), minutes: 30 });
    const long = await bookings.book({ room: 'Atlas', owner: 'ada', start: at('10:00'), minutes: 240 });

    expect(short).toStrictEqual({ id: 1, room: 'Atlas', owner: 'ada', start: at('09:30'), end: at('10:00') });
    expect(long).toStrictEqual({ id: 2, room: 'Atlas', owner: 'ada', start: at('10:00'), end: at('14:00') });
  });

  it.each([
    { label: '09:15', start: at('09:15') },
    { label: 'one second past 09:00', start: new Date('2026-03-02T09:00:01Z') },
    { label: 'one millisecond past 09:00', start: new Date('2026-03-02T09:00:00.001Z') },
    { label: 'an invalid date', start: new Date('not a date') },
  ])('refuses a start that is not on the hour or half hour: $label', async ({ start }) => {
    const bookings = createBookings();

    await expectRefusal(
      bookings.book({ room: 'Atlas', owner: 'ada', start, minutes: 60 }),
      'A booking starts on the hour or the half hour.',
    );
  });

  it.each([0, -30, 15, 45, 270, 30.5])(
    'refuses a length outside 30 minutes to 4 hours or not in steps of 30 minutes: %s',
    async (minutes) => {
      const bookings = createBookings();

      await expectRefusal(
        bookings.book({ room: 'Atlas', owner: 'ada', start: at('09:00'), minutes }),
        'A booking lasts from 30 minutes to 4 hours, in steps of 30 minutes.',
      );
    },
  );
});

describe('clashes', () => {
  it.each([
    { label: 'overlapping its start', start: '09:30', minutes: 60 },
    { label: 'overlapping its end', start: '11:30', minutes: 60 },
    { label: 'containing it', start: '09:00', minutes: 240 },
    { label: 'inside it', start: '10:30', minutes: 30 },
    { label: 'at the same time', start: '10:00', minutes: 120 },
  ])('refuses a booking that overlaps another booking of the same room: $label', async ({ start, minutes }) => {
    const bookings = createBookings();
    const existing = await bookings.book({ room: 'Atlas', owner: 'ada', start: at('10:00'), minutes: 120 });

    await expectRefusal(
      bookings.book({ room: 'Atlas', owner: 'bob', start: at(start), minutes }),
      'Atlas is already booked from 2026-03-02T10:00:00.000Z.',
    );
    expect(await bookings.list('Atlas')).toStrictEqual([existing]);
  });

  it('books different rooms for the same time', async () => {
    const bookings = createBookings();

    const atlas = await bookings.book({ room: 'Atlas', owner: 'ada', start: at('09:00'), minutes: 60 });
    const borealis = await bookings.book({ room: 'Borealis', owner: 'bob', start: at('09:00'), minutes: 60 });
    const cosmos = await bookings.book({ room: 'Cosmos', owner: 'cy', start: at('09:00'), minutes: 60 });

    expect(await bookings.list('Atlas')).toStrictEqual([atlas]);
    expect(await bookings.list('Borealis')).toStrictEqual([borealis]);
    expect(await bookings.list('Cosmos')).toStrictEqual([cosmos]);
    expect([atlas.end, borealis.end, cosmos.end]).toStrictEqual([at('10:00'), at('10:00'), at('10:00')]);
  });

  it('allows a booking that starts exactly when another ends', async () => {
    const bookings = createBookings();
    const middle = await bookings.book({ room: 'Atlas', owner: 'ada', start: at('10:00'), minutes: 60 });

    const after = await bookings.book({ room: 'Atlas', owner: 'bob', start: at('11:00'), minutes: 30 });
    const before = await bookings.book({ room: 'Atlas', owner: 'bob', start: at('09:30'), minutes: 30 });

    expect(after).toStrictEqual({ id: 2, room: 'Atlas', owner: 'bob', start: at('11:00'), end: at('11:30') });
    expect(before).toStrictEqual({ id: 3, room: 'Atlas', owner: 'bob', start: at('09:30'), end: at('10:00') });
    expect(await bookings.list('Atlas')).toStrictEqual([before, middle, after]);
  });
});

describe('list', () => {
  it("lists a room's bookings by start time", async () => {
    const bookings = createBookings();
    const afternoon = await bookings.book({ room: 'Atlas', owner: 'ada', start: at('14:00'), minutes: 60 });
    const morning = await bookings.book({ room: 'Atlas', owner: 'bob', start: at('09:00'), minutes: 60 });
    const midday = await bookings.book({ room: 'Atlas', owner: 'cy', start: at('11:30'), minutes: 60 });
    await bookings.book({ room: 'Borealis', owner: 'ada', start: at('10:00'), minutes: 60 });

    const listed = await bookings.list('Atlas');

    expect(listed).toStrictEqual([morning, midday, afternoon]);
  });
});

describe('cancel', () => {
  it('cancels a booking for the person who made it and frees its time', async () => {
    const bookings = createBookings();
    const booking = await bookings.book({ room: 'Atlas', owner: 'ada', start: at('09:00'), minutes: 60 });

    await bookings.cancel(booking.id, 'ada');

    expect(await bookings.list('Atlas')).toStrictEqual([]);
    const rebooked = await bookings.book({ room: 'Atlas', owner: 'bob', start: at('09:00'), minutes: 60 });
    expect(rebooked).toStrictEqual({ id: 2, room: 'Atlas', owner: 'bob', start: at('09:00'), end: at('10:00') });
    expect(await bookings.list('Atlas')).toStrictEqual([rebooked]);
  });

  it('refuses to cancel a booking for someone who did not make it', async () => {
    const bookings = createBookings();
    const booking = await bookings.book({ room: 'Atlas', owner: 'ada', start: at('09:00'), minutes: 60 });

    await expectRefusal(bookings.cancel(booking.id, 'bob'), 'Only the person who made a booking can cancel it.');
    expect(await bookings.list('Atlas')).toStrictEqual([booking]);
  });

  it('refuses to cancel a booking that does not exist', async () => {
    const bookings = createBookings();
    const booking = await bookings.book({ room: 'Atlas', owner: 'ada', start: at('09:00'), minutes: 60 });

    await expectRefusal(bookings.cancel(booking.id + 1, 'ada'), `There is no booking ${booking.id + 1}.`);
    expect(await bookings.list('Atlas')).toStrictEqual([booking]);
  });
});
