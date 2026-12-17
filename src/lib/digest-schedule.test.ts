import { describe, it, expect } from 'vitest';
import { edmontonNow, isSendHour, SEND_HOUR } from './digest-schedule';

// The whole point of the two-cron-hours design is that exactly ONE of the
// 03:00/04:00 UTC firings lands on 9 PM local — and which one flips with DST.
// These tests pin that behavior so a future refactor can't silently shift the
// send to 8 PM or 10 PM half the year.
describe('edmontonNow / isSendHour (DST gate)', () => {
  it('summer (MDT, UTC-6): 03:00 UTC is 9 PM local the day before → sends', () => {
    const { dateIso, hour } = edmontonNow(new Date('2026-05-27T03:00:00Z'));
    expect(hour).toBe(SEND_HOUR);
    expect(dateIso).toBe('2026-05-26');
    expect(isSendHour(new Date('2026-05-27T03:00:00Z'))).toBe(true);
  });

  it('summer (MDT): 04:00 UTC is 10 PM local → does NOT send', () => {
    expect(edmontonNow(new Date('2026-05-27T04:00:00Z')).hour).toBe(22);
    expect(isSendHour(new Date('2026-05-27T04:00:00Z'))).toBe(false);
  });

  it('winter (MST, UTC-7): 04:00 UTC is 9 PM local the day before → sends', () => {
    const { dateIso, hour } = edmontonNow(new Date('2026-01-07T04:00:00Z'));
    expect(hour).toBe(SEND_HOUR);
    expect(dateIso).toBe('2026-01-06');
    expect(isSendHour(new Date('2026-01-07T04:00:00Z'))).toBe(true);
  });

  it('winter (MST): 03:00 UTC is 8 PM local → does NOT send', () => {
    expect(edmontonNow(new Date('2026-01-07T03:00:00Z')).hour).toBe(20);
    expect(isSendHour(new Date('2026-01-07T03:00:00Z'))).toBe(false);
  });
});
