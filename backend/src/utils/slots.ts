import { HttpError } from '../errors';
import { SLOT_LABELS } from '../types';
import type { Slot } from '../types';

export const duplicateSlotError = (slot: Slot): HttpError => {
  const label = SLOT_LABELS[slot];
  const article = label.startsWith('After') ? 'an' : 'a';
  return new HttpError(400, `You already have ${article} ${label} reading for this date.`);
};
