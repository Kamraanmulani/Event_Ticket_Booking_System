import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { concert, normalUser } from '../test/fixtures';
import { jsonResponse, mockFetch, sentRequest } from '../test/fetchMock';
import { renderApp } from '../test/renderApp';

let fetchMock: ReturnType<typeof mockFetch>;

beforeEach(() => {
  localStorage.clear();
  fetchMock = mockFetch();
});

const match = { ...concert, id: 'e2', name: 'City Derby', category: 'sports' };

describe('events page', () => {
  it('shows a loading state while the events are on their way', () => {
    fetchMock.mockReturnValue(new Promise(() => {}));

    renderApp('/events', normalUser);

    expect(screen.getByRole('status')).toHaveTextContent('Loading events');
  });

  it('lists a card for each upcoming event, in the order the server gives', async () => {
    fetchMock.mockResolvedValue(jsonResponse([concert, match]));

    renderApp('/events', normalUser);

    const list = await screen.findByRole('list', { name: 'Upcoming events' });
    const names = within(list)
      .getAllByRole('heading')
      .map((heading) => heading.textContent);
    expect(names).toEqual(['Indie Evening', 'City Derby']);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(sentRequest(fetchMock).url).toBe('http://localhost:4000/api/events');
    expect(sentRequest(fetchMock).headers.get('Authorization')).toBe('Bearer abc');
  });
});
