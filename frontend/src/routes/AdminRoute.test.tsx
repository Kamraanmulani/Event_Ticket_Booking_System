import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { adminUser, normalUser } from '../test/fixtures';
import { renderGuarded } from '../test/renderGuarded';
import { AdminRoute } from './AdminRoute';

beforeEach(() => localStorage.clear());

describe('AdminRoute', () => {
  it('shows the page to an admin', () => {
    renderGuarded(<AdminRoute />, adminUser);

    expect(screen.getByText('Secret page')).toBeInTheDocument();
  });

  it('redirects a normal user to the home page', () => {
    renderGuarded(<AdminRoute />, normalUser);

    expect(screen.getByText('Home page')).toBeInTheDocument();
    expect(screen.queryByText('Secret page')).not.toBeInTheDocument();
  });

  it('sends a visitor to the login page', () => {
    renderGuarded(<AdminRoute />, null);

    expect(screen.getByText('Login page, came from /secret?tab=2')).toBeInTheDocument();
  });
});
