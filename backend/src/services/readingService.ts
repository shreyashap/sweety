import { HttpError } from '../errors';
import { readingRepository } from '../repositories/readingRepository';
import type { CreateReadingInput, Reading } from '../types';
import { duplicateSlotError } from '../utils/slots';

const MAX_READINGS_PER_DAY = 4;

export const readingService = {
  async listByDate(userId: string, date: string): Promise<Reading[]> {
    return readingRepository.findByDate(userId, date);
  },

  async create(userId: string, input: CreateReadingInput): Promise<Reading> {
    const count = await readingRepository.countByDate(userId, input.date);

    if (count >= MAX_READINGS_PER_DAY) {
      throw new HttpError(400, 'You can add only 4 readings per day.');
    }

    const existing = await readingRepository.findBySlot(userId, input.date, input.slot);

    if (existing) {
      throw duplicateSlotError(input.slot);
    }

    return readingRepository.create(userId, input);
  },

  async update(userId: string, id: string, input: CreateReadingInput): Promise<Reading> {
    const existing = await readingRepository.findById(userId, id);

    if (!existing) {
      throw new HttpError(404, 'Reading not found.');
    }

    const conflicting = await readingRepository.findBySlot(userId, input.date, input.slot);

    if (conflicting && conflicting.id !== id) {
      throw duplicateSlotError(input.slot);
    }

    const updated = await readingRepository.update(userId, id, input);

    if (!updated) {
      throw new HttpError(404, 'Reading not found.');
    }

    return updated;
  },

  async delete(userId: string, id: string): Promise<void> {
    const deleted = await readingRepository.delete(userId, id);

    if (!deleted) {
      throw new HttpError(404, 'Reading not found.');
    }
  }
};
