import { db } from '../config/db';
import type { CreateReadingInput, Reading, Slot } from '../types';
import { isUniqueViolation } from '../utils/dbErrors';
import { duplicateSlotError } from '../utils/slots';

interface ReadingRow {
  id: string;
  user_id: string;
  date: string;
  slot: Slot;
  value: number;
  created_at: Date;
  updated_at: Date;
}

const toReading = (row: ReadingRow): Reading => ({
  id: row.id,
  userId: row.user_id,
  date: row.date,
  slot: row.slot,
  value: row.value,
  createdAt: row.created_at.toISOString(),
  updatedAt: row.updated_at.toISOString()
});

const slotOrder = `CASE slot
  WHEN 'morning_fasting' THEN 1
  WHEN 'after_breakfast' THEN 2
  WHEN 'after_lunch' THEN 3
  ELSE 4
END`;

export const readingRepository = {
  async findByDate(userId: string, date: string): Promise<Reading[]> {
    const result = await db.query<ReadingRow>(
      `SELECT id, user_id, reading_date AS date, slot, value, created_at, updated_at
       FROM readings
       WHERE user_id = $1 AND reading_date = $2
       ORDER BY ${slotOrder}`,
      [userId, date]
    );
    return result.rows.map(toReading);
  },

  async findByDateRange(userId: string, from: string, to: string): Promise<Reading[]> {
    const result = await db.query<ReadingRow>(
      `SELECT id, user_id, reading_date AS date, slot, value, created_at, updated_at
       FROM readings
       WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
       ORDER BY reading_date, ${slotOrder}`,
      [userId, from, to]
    );
    return result.rows.map(toReading);
  },

  async findPaginated(
    userId: string,
    page: number,
    limit: number
  ): Promise<{ readings: Reading[]; total: number }> {
    const offset = (page - 1) * limit;
    const [rows, count] = await Promise.all([
      db.query<ReadingRow>(
        `SELECT id, user_id, reading_date AS date, slot, value, created_at, updated_at
         FROM readings
         WHERE user_id = $1
         ORDER BY reading_date DESC, ${slotOrder} DESC, id DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
      ),
      db.query<{ count: string }>(
        'SELECT COUNT(*)::text AS count FROM readings WHERE user_id = $1',
        [userId]
      )
    ]);

    return {
      readings: rows.rows.map(toReading),
      total: Number(count.rows[0]?.count ?? 0)
    };
  },

  async countByDate(userId: string, date: string): Promise<number> {
    const result = await db.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM readings WHERE user_id = $1 AND reading_date = $2',
      [userId, date]
    );
    return Number(result.rows[0]?.count ?? 0);
  },

  async findBySlot(userId: string, date: string, slot: Slot): Promise<Reading | null> {
    const result = await db.query<ReadingRow>(
      `SELECT id, user_id, reading_date AS date, slot, value, created_at, updated_at
       FROM readings
       WHERE user_id = $1 AND reading_date = $2 AND slot = $3`,
      [userId, date, slot]
    );
    const row = result.rows[0];
    return row ? toReading(row) : null;
  },

  async findById(userId: string, id: string): Promise<Reading | null> {
    const result = await db.query<ReadingRow>(
      `SELECT id, user_id, reading_date AS date, slot, value, created_at, updated_at
       FROM readings
       WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );
    const row = result.rows[0];
    return row ? toReading(row) : null;
  },

  async create(userId: string, input: CreateReadingInput): Promise<Reading> {
    try {
      const result = await db.query<ReadingRow>(
        `INSERT INTO readings (user_id, reading_date, slot, value)
         VALUES ($1, $2, $3, $4)
         RETURNING id, user_id, reading_date AS date, slot, value, created_at, updated_at`,
        [userId, input.date, input.slot, input.value]
      );
      return toReading(result.rows[0] as ReadingRow);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw duplicateSlotError(input.slot);
      }
      throw error;
    }
  },

  async update(userId: string, id: string, input: CreateReadingInput): Promise<Reading | null> {
    try {
      const result = await db.query<ReadingRow>(
        `UPDATE readings
         SET reading_date = $3, slot = $4, value = $5
         WHERE id = $1 AND user_id = $2
         RETURNING id, user_id, reading_date AS date, slot, value, created_at, updated_at`,
        [id, userId, input.date, input.slot, input.value]
      );
      const row = result.rows[0];
      return row ? toReading(row) : null;
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw duplicateSlotError(input.slot);
      }
      throw error;
    }
  },

  async delete(userId: string, id: string): Promise<boolean> {
    const result = await db.query('DELETE FROM readings WHERE id = $1 AND user_id = $2', [
      id,
      userId
    ]);
    return result.rowCount === 1;
  }
};
