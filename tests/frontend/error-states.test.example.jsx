/**
 * SANITIZED SHOWCASE TEST EXAMPLE — Adapted from frontend/src/test/p1ErrorStates.test.jsx
 *
 * Demonstrates testing that failed API reads render an explicit error card with
 * correlation requestId and Retry button — never flashing an empty state.
 */

import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { DataStateExample } from '../../examples/frontend/data-state.example.jsx';

describe('DataState error & retry guarantees', () => {
  it('renders error details and requestId instead of empty state on API failure', () => {
    const onRetry = vi.fn();
    render(
      <DataStateExample
        isLoading={false}
        isError={true}
        isEmpty={true}
        error={{ message: 'Database unavailable', requestId: 'req-example-500' }}
        onRetry={onRetry}
        skeleton={<p>Loading...</p>}
        emptyState={<p>No records found</p>}
      >
        <p>Loaded rows</p>
      </DataStateExample>
    );

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByText(/Database unavailable/i)).toBeTruthy();
    expect(screen.getByText(/req-example-500/)).toBeTruthy();
    expect(screen.queryByText(/No records found/i)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
