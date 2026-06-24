import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import FilterBar from './FilterBar';

describe('FilterBar', () => {
  it('emits segmented filter changes without routing away', () => {
    const onFilterChange = vi.fn();

    render(
      <MemoryRouter>
        <FilterBar
          filters={{ category: '', weekId: '', watched: undefined, notInterested: undefined }}
          onFilterChange={onFilterChange}
          weeks={[{ number: 1, name: '第1期' }]}
          categories={['知识', '其他']}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: '已观看' }));

    expect(onFilterChange).toHaveBeenCalledWith({ watched: true });
  });

  it('emits empty category when selecting 全部分类', () => {
    const onFilterChange = vi.fn();

    render(
      <MemoryRouter>
        <FilterBar
          filters={{ category: '知识', weekId: '', watched: undefined, notInterested: undefined }}
          onFilterChange={onFilterChange}
          weeks={[{ number: 1, name: '第1期' }]}
          categories={['知识', '其他']}
          compact
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /知识/i }));
    fireEvent.click(screen.getByText('全部分类'));

    expect(onFilterChange).toHaveBeenLastCalledWith({ category: '' });
  });
});
