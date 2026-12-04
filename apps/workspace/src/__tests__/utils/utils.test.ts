/**
 * Utility Functions Tests
 *
 * Tests core utility functions:
 * - cn (classname merging)
 * - Date formatting
 * - Other helpers
 */

import { describe, it, expect } from 'vitest';
import { cn, formatDate, formatRelativeTime } from '@/utils';

describe('Utility Functions', () => {
  describe('cn (classname merging)', () => {
    it('should merge class names', () => {
      const result = cn('foo', 'bar');
      expect(result).toBe('foo bar');
    });

    it('should handle conditional classes', () => {
      const result = cn('base', true && 'included', false && 'excluded');
      expect(result).toBe('base included');
    });

    it('should handle undefined and null values', () => {
      const result = cn('base', undefined, null, 'end');
      expect(result).toBe('base end');
    });

    it('should handle arrays', () => {
      const result = cn(['foo', 'bar']);
      expect(result).toBe('foo bar');
    });

    it('should handle objects', () => {
      const result = cn({ foo: true, bar: false, baz: true });
      expect(result).toBe('foo baz');
    });

    it('preserves the workspace typography contract beside text colours', () => {
      const result = cn('ui-control-copy', 'text-muted-foreground');
      expect(result).toBe('ui-control-copy text-muted-foreground');
    });
  });

  describe('formatDate', () => {
    it('should format a Date object', () => {
      const date = new Date('2024-01-15T10:30:00');
      const result = formatDate(date);

      expect(result).toContain('Jan');
      expect(result).toContain('15');
      expect(result).toContain('2024');
    });

    it('should format a date string', () => {
      const result = formatDate('2024-06-20T14:45:00');

      expect(result).toContain('Jun');
      expect(result).toContain('20');
      expect(result).toContain('2024');
    });

    it('should accept custom format options', () => {
      const date = new Date('2024-01-15T10:30:00');
      const result = formatDate(date, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      expect(result).toContain('January');
      expect(result).toContain('15');
      expect(result).toContain('2024');
    });
  });

  describe('formatRelativeTime', () => {
    it('should format time a few seconds ago', () => {
      const now = new Date();
      const result = formatRelativeTime(now);

      expect(result).toMatch(/just now|seconds? ago/i);
    });

    it('should format time minutes ago', () => {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      const result = formatRelativeTime(fiveMinutesAgo);

      expect(result).toMatch(/5 minutes? ago/i);
    });

    it('should format time hours ago', () => {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      const result = formatRelativeTime(twoHoursAgo);

      expect(result).toMatch(/2 hours? ago/i);
    });

    it('should format time days ago', () => {
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
      const result = formatRelativeTime(threeDaysAgo);

      expect(result).toMatch(/3 days? ago/i);
    });
  });
});
