import { screen, waitFor } from '@testing-library/react';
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

describe('the search bar and filter panel', () => {
  const field = (label: string) => screen.getByLabelText(label);

  it('shows the filters that are in the address', () => {
    renderApp(
      '/events?q=indie&venue=arena&category=sports&from=2027-01-01&maxPrice=50',
      normalUser,
    );

    expect(field('Search by name')).toHaveValue('indie');
    expect(field('Venue')).toHaveValue('arena');
    expect(field('Category')).toHaveValue('sports');
    expect(field('From date')).toHaveValue('2027-01-01');
    expect(field('Max price')).toHaveValue('50');
  });

  it.each([
    ['Search by name', 'jazz', 'q=jazz'],
    ['Venue', 'hall', 'venue=hall'],
    ['Min price', '10', 'minPrice=10'],
    ['Max price', '90', 'maxPrice=90'],
  ])('searches after typing into "%s"', async (label, text, query) => {
    const user = renderApp('/events', normalUser);

    await user.type(field(label), text);

    await waitFor(() => expect(lastUrl()).toBe(`${searchUrl}?${query}`));
    // One request for the first load and one for the finished text, none per keystroke.
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('searches as soon as a category is chosen, keeping text still being typed', async () => {
    const user = renderApp('/events', normalUser);

    await user.type(field('Search by name'), 'jazz');
    await user.selectOptions(field('Category'), 'concert');

    expect(lastUrl()).toBe(`${searchUrl}?category=concert`);
    await waitFor(() => expect(lastUrl()).toBe(`${searchUrl}?q=jazz&category=concert`));
  });

  it('searches between two dates', async () => {
    const user = renderApp('/events', normalUser);

    await user.type(field('From date'), '2027-01-01');
    await user.type(field('To date'), '2027-01-31');

    await waitFor(() => expect(lastUrl()).toContain('to='));
    expect(lastUrl()).toContain('from=');
  });
});

describe('clearing and going back', () => {
  const field = (label: string) => screen.getByLabelText(label);
  const clear = () => screen.queryByRole('button', { name: 'Clear filters' });
  const back = () => screen.getByRole('button', { name: 'Browser back' });

  it('offers "Clear filters" only when something is filtered', () => {
    renderApp('/events', normalUser);

    expect(clear()).not.toBeInTheDocument();
  });

  it('empties every filter and shows all events again', async () => {
    const user = renderApp('/events?q=indie&venue=arena&category=concert', normalUser);

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(field('Search by name')).toHaveValue('');
    expect(field('Venue')).toHaveValue('');
    expect(field('Category')).toHaveValue('');
    expect(lastUrl()).toBe('http://localhost:4000/api/events');
    expect(clear()).not.toBeInTheDocument();
  });

  it('leaves the keyboard in the search box, as the button goes away', async () => {
    const user = renderApp('/events?venue=arena', normalUser);

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(field('Search by name')).toHaveFocus();
  });

  it('also drops text that has not been searched yet', async () => {
    const user = renderApp('/events?category=concert', normalUser);
    await user.type(field('Venue'), 'hall');

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    await new Promise((resolve) => setTimeout(resolve, 400));

    expect(field('Venue')).toHaveValue('');
    expect(lastUrl()).toBe('http://localhost:4000/api/events');
  });

  it('restores the earlier filters with the back button', async () => {
    const user = renderApp('/events?venue=arena', normalUser);
    await user.selectOptions(field('Category'), 'concert');

    await user.click(back());

    expect(field('Category')).toHaveValue('');
    expect(field('Venue')).toHaveValue('arena');
    expect(lastUrl()).toBe(`${searchUrl}?venue=arena`);
  });
});

describe('the filter panel on a small screen', () => {
  const toggle = (name = 'Filters') => screen.getByRole('button', { name });

  it('starts closed and opens and closes from the Filters button', async () => {
    const user = renderApp('/events', normalUser);
    const panelId = toggle().getAttribute('aria-controls') ?? '';
    const panel = document.getElementById(panelId);

    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveClass('max-md:hidden');

    await user.click(toggle());

    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(panel).not.toHaveClass('max-md:hidden');

    await user.click(toggle());

    expect(panel).toHaveClass('max-md:hidden');
  });

  it('says how many filters are set while closed', () => {
    renderApp('/events?q=indie&venue=arena&category=concert', normalUser);

    expect(toggle('Filters (2)')).toBeInTheDocument();
  });
});
