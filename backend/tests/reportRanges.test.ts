import { describe, expect, it } from 'vitest';
import { getReportRange } from '../src/utils/reportRanges';

describe('report ranges', () => {
  it('uses only the selected date for a daily report', () => {
    expect(getReportRange('daily', '2026-10-15')).toEqual({
      from: '2026-10-15',
      to: '2026-10-15'
    });
  });

  it('starts month-to-date on the first of the selected month', () => {
    expect(getReportRange('month-to-date', '2026-10-15')).toEqual({
      from: '2026-10-01',
      to: '2026-10-15'
    });
  });

  it('uses the whole previous month for a monthly report', () => {
    expect(getReportRange('monthly', '2026-10-15')).toEqual({
      from: '2026-09-01',
      to: '2026-09-30'
    });
  });

  it('handles January by using December of the previous year', () => {
    expect(getReportRange('monthly', '2027-01-15')).toEqual({
      from: '2026-12-01',
      to: '2026-12-31'
    });
  });
});
