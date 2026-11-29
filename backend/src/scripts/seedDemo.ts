import bcrypt from 'bcrypt';
import { cache } from '../cache/cache';
import { db } from '../config/db';
import { readingRepository } from '../repositories/readingRepository';
import { userRepository } from '../repositories/userRepository';
import { SLOTS } from '../types';
import type { Slot } from '../types';

const DEMO_NAME = 'Demo User';
const DEMO_EMAIL = 'demo@sweety.test';
const DEMO_PASSWORD = 'Demo12345';
const DAYS_OF_DATA = 14;

const pad = (value: number): string => String(value).padStart(2, '0');

const formatDate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const dateFromToday = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDate(date);
};

const slotsForDay = (dayIndex: number): Slot[] => {
  const count = dayIndex % 4 === 0 ? 4 : (dayIndex % 3) + 1;
  return SLOTS.slice(0, count);
};

const valueFor = (dayIndex: number, slotIndex: number, slot: Slot): number => {
  const base = 88 + ((dayIndex * 7 + slotIndex * 11) % 42);
  return slot === 'morning_fasting' ? base - 5 : base + slotIndex * 4;
};

const seedDemo = async (): Promise<void> => {
  await userRepository.deleteByEmail(DEMO_EMAIL);

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const user = await userRepository.create({
    name: DEMO_NAME,
    email: DEMO_EMAIL,
    passwordHash
  });

  let count = 0;

  for (let dayIndex = 0; dayIndex < DAYS_OF_DATA; dayIndex++) {
    const date = dateFromToday(-dayIndex);
    const slots = slotsForDay(dayIndex);

    for (const [slotIndex, slot] of slots.entries()) {
      await readingRepository.create(user.id, {
        date,
        slot,
        value: valueFor(dayIndex, slotIndex, slot)
      });
      count++;
    }
  }

  await cache.deleteByPattern(`sweety:report:${user.id}:*`);

  console.log(`Seeded ${count} readings for ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
};

seedDemo()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      await cache.quit();
      await db.end();
    } catch (error) {
      console.error(error);
    }
  });
