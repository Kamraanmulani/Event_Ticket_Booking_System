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

describe('events page without events to show', () => {
  const unavailable = () =>
    jsonResponse({ code: 'INTERNAL_ERROR', message: 'Something broke on our side' }, 500);

  it('says when there are no upcoming events', async () => {
    fetchMock.mockResolvedValue(jsonResponse([]));

    renderApp('/events', normalUser);

    expect(await screen.findByText('No upcoming events')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Upcoming events' })).not.toBeInTheDocument();
  });

  it('shows what went wrong when loading fails', async () => {
    fetchMock.mockResolvedValue(unavailable());

    renderApp('/events', normalUser);

    expect(await screen.findByRole('alert')).toHaveTextContent('Something broke on our side');
  });

  it('loads again on "Try again"', async () => {
    fetchMock.mockResolvedValueOnce(unavailable()).mockResolvedValueOnce(jsonResponse([concert]));
    const user = renderApp('/events', normalUser);

    await user.click(await screen.findByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Indie Evening' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
