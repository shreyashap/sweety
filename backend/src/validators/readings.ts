import { z } from 'zod';
import { SLOTS } from '../types';

const pad = (value: number): string => String(value).padStart(2, '0');

const formatDate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const isRealDate = (value: string): boolean => {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
};

export const dateSchema = z
  .string({ error: 'Please select a date.' })
  .refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), 'Please enter a valid date.')
  .refine(isRealDate, 'Please enter a valid date.')
  .refine((value) => value <= formatDate(new Date()), 'Date cannot be in the future.');

const valueSchema = z.preprocess(
  (value) => {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }
    if (typeof value === 'number') {
      return Number.isNaN(value) ? 0 : value;
    }
    if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
      return Number(value.trim());
    }
    return 0;
  },
  z
    .number({ error: 'Please enter a glucose value.' })
    .refine(
      (value) => Number.isInteger(value) && value >= 40 && value <= 600,
      'Value must be between 40 and 600 mg/dl.'
    )
);

const slotSchema = z.enum(SLOTS, { error: 'Please select a valid time slot.' });

export const createReadingSchema = z.object({
  date: dateSchema,
  slot: slotSchema,
  value: valueSchema
});

export const updateReadingSchema = createReadingSchema;

export const dateQuerySchema = z.object({
  date: dateSchema
});

const positiveInt = (label: string, max?: number) => {
  const schema = z.coerce
    .number({ error: `Please enter a valid ${label}.` })
    .int(`Please enter a valid ${label}.`)
    .min(1, `${label} must be at least 1.`);

  return max ? schema.max(max, `${label} cannot exceed ${max}.`) : schema;
};

export const historyQuerySchema = z.object({
  page: positiveInt('page').default(1),
  limit: positiveInt('limit', 50).default(10)
});

export const readingIdParamSchema = z.object({
  id: z.string().uuid('Invalid reading id.')
});
