import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { normalUser } from '../test/fixtures';
import { renderGuarded } from '../test/renderGuarded';
import { ProtectedRoute } from './ProtectedRoute';

beforeEach(() => localStorage.clear());

describe('ProtectedRoute', () => {
  it('shows the page to a logged in user', () => {
    renderGuarded(<ProtectedRoute />, normalUser);

    expect(screen.getByText('Secret page')).toBeInTheDocument();
  });

  it('sends a visitor to the login page and remembers where they were going', () => {
    renderGuarded(<ProtectedRoute />, null);

    expect(screen.getByText('Login page, came from /secret?tab=2')).toBeInTheDocument();
    expect(screen.queryByText('Secret page')).not.toBeInTheDocument();
  });
});
