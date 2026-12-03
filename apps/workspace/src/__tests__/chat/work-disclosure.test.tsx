import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { WorkDisclosure, separateWorkNotes } from '@/components/ui/chat/message-item/WorkDisclosure';

it('has one normal Thinking disclosure and collapses when the response ends', () => {
  const { rerender } = render(<WorkDisclosure isLive hasExplanation><p>I am comparing the stated fees.</p></WorkDisclosure>);
  const label = screen.getByText('Thinking');
  expect(screen.queryByText('Working')).not.toBeInTheDocument();
  fireEvent.click(label);
  expect(label.closest('details')).toHaveAttribute('open');
  rerender(<WorkDisclosure isLive={false} durationMs={125000} hasExplanation><p>I am comparing the stated fees.</p></WorkDisclosure>);
  expect(screen.getByText('Worked for 2m 5s').closest('details')).not.toHaveAttribute('open');
});

it('does not invent elapsed time for historical responses and labels failures honestly', () => {
  const { rerender } = render(<WorkDisclosure isLive={false} hasExplanation={false} />);
  expect(screen.queryByText(/Worked for/)).not.toBeInTheDocument();
  rerender(<WorkDisclosure isLive={false} durationMs={5000} interrupted hasExplanation={false} />);
  expect(screen.getByText('Stopped after 5s')).toBeVisible();
});

it('separates only an exact public explanation prefix, never unrelated answer text', () => {
  expect(separateWorkNotes('I will compare the fees.\nBeta costs less.', ['I will compare the fees.'])).toEqual({
    answer: 'Beta costs less.', explanation: 'I will compare the fees.',
  });
  expect(separateWorkNotes('Beta costs less.', ['Unrelated note.'])).toEqual({ answer: 'Beta costs less.', explanation: '' });
});
