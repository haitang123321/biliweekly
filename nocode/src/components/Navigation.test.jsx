import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navigation from './Navigation';

vi.mock('@/components/NotificationPanel', () => ({
  default: () => <div>notification-panel</div>,
}));

describe('Navigation', () => {
  it('points the category entry to the unfiltered category route', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Navigation />
      </MemoryRouter>
    );

    const categoryLinks = screen.getAllByRole('link', { name: /分区/i });
    expect(categoryLinks).toHaveLength(2);
    categoryLinks.forEach((link) => expect(link).toHaveAttribute('href', '/category'));
  });
});
