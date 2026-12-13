import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { concert, normalUser } from '../test/fixtures';
import { jsonResponse, mockFetch } from '../test/fetchMock';
import { renderApp } from '../test/renderApp';

let fetchMock: ReturnType<typeof mockFetch>;

beforeEach(() => {
  localStorage.clear();
  fetchMock = mockFetch();
  fetchMock.mockImplementation(async () => jsonResponse([concert]));
});

const lastUrl = () => String(fetchMock.mock.lastCall?.[0]);
const searchUrl = 'http://localhost:4000/api/events/search';

describe('filters in the address', () => {
  it('searches with them, so a reload keeps the results', async () => {
    renderApp('/events?q=indie&category=concert', normalUser);

    await screen.findByRole('heading', { name: 'Indie Evening' });
    expect(lastUrl()).toBe(`${searchUrl}?q=indie&category=concert`);
  });

  it('says when nothing matches', async () => {
    fetchMock.mockImplementation(async () => jsonResponse([]));

    renderApp('/events?q=zzz', normalUser);

    expect(await screen.findByText('No events match your filters')).toBeInTheDocument();
  });

  it('explains an impossible range without asking the server', async () => {
    renderApp('/events?minPrice=50&maxPrice=10', normalUser);

    expect(screen.getByText('The minimum price is above the maximum price')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
