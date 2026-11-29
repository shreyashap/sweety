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

  it('uses the whole selected month for a monthly report', () => {
    expect(getReportRange('monthly', '2026-10-15')).toEqual({
      from: '2026-10-01',
      to: '2026-10-31'
    });
  });

  it('uses the correct number of days in the selected month', () => {
    expect(getReportRange('monthly', '2028-02-10')).toEqual({
      from: '2028-02-01',
      to: '2028-02-29'
    });
  });
});
