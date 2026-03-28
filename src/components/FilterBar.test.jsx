import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import FilterBar from './FilterBar';

describe('FilterBar', () => {
  it('emits filter changes without routing away', () => {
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

    fireEvent.change(screen.getByLabelText('分类'), { target: { value: '知识' } });

    expect(onFilterChange).toHaveBeenCalledWith({ category: '知识' });
  });
});
