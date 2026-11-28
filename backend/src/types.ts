export const SLOTS = [
  'morning_fasting',
  'after_breakfast',
  'after_lunch',
  'after_dinner'
] as const;

export type Slot = (typeof SLOTS)[number];

export const SLOT_LABELS: Record<Slot, string> = {
  morning_fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner'
};

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface Reading {
  id: string;
  userId: string;
  date: string;
  slot: Slot;
  value: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReadingInput {
  date: string;
  slot: Slot;
  value: number;
}

export interface ReadingSummary {
  highest: number;
  lowest: number;
  average: number;
  count: number;
  range: {
    from: string;
    to: string;
  };
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
