import { Filter } from 'lucide-react';
import { motion } from 'framer-motion';

const dedupeByValue = (items) => {
  const seen = new Set();

  return items.filter((item) => {
    const normalizedValue = String(item?.value ?? '').trim();

    if (!normalizedValue || seen.has(normalizedValue)) {
      return false;
    }

    seen.add(normalizedValue);
    return true;
  });
};

const FilterBar = ({ filters, onFilterChange, weeks, categories = [], disabled = false }) => {
  const weekOptions = dedupeByValue(
    weeks.map((week) => ({
      value: week.number,
      label: week.name || `第${week.number}期`,
    }))
  );

  const categoryOptions = dedupeByValue(
    categories.map((category) => ({
      value: category,
      label: category,
    }))
  );

  return (
    <motion.div
      className="rounded-[22px] border border-[#e5e5e5] bg-white p-4 md:p-5"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08, duration: 0.28 }}
    >
      <div className="mb-4 flex items-start gap-3 sm:items-center">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ff0000] text-white">
          <Filter className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-[#0f0f0f]">筛选内容</h3>
          <p className="text-sm text-[#606060]">像 YouTube 一样先筛选，再快速刷列表。</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <label htmlFor="week-filter" className="mb-2 block text-sm font-medium text-[#0f0f0f]">
            期数
          </label>
          <select
            id="week-filter"
            disabled={disabled}
            value={filters.weekId || ''}
            onChange={(event) => onFilterChange({ weekId: event.target.value })}
            className="w-full rounded-xl border border-[#d3d3d3] bg-white px-4 py-3 text-[#0f0f0f] outline-none transition focus:border-[#0f0f0f] focus:ring-2 focus:ring-[#0f0f0f]/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">全部期数</option>
            {weekOptions.map((week) => (
              <option key={week.value} value={week.value}>
                {week.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="category-filter" className="mb-2 block text-sm font-medium text-[#0f0f0f]">
            分类
          </label>
          <select
            id="category-filter"
            disabled={disabled}
            value={filters.category || ''}
            onChange={(event) => onFilterChange({ category: event.target.value })}
            className="w-full rounded-xl border border-[#d3d3d3] bg-white px-4 py-3 text-[#0f0f0f] outline-none transition focus:border-[#0f0f0f] focus:ring-2 focus:ring-[#0f0f0f]/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">全部分类</option>
            {categoryOptions.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="watched-filter" className="mb-2 block text-sm font-medium text-[#0f0f0f]">
            观看状态
          </label>
          <select
            id="watched-filter"
            disabled={disabled}
            value={filters.watched === undefined ? '' : String(filters.watched)}
            onChange={(event) =>
              onFilterChange({
                watched: event.target.value === '' ? undefined : event.target.value === 'true',
              })
            }
            className="w-full rounded-xl border border-[#d3d3d3] bg-white px-4 py-3 text-[#0f0f0f] outline-none transition focus:border-[#0f0f0f] focus:ring-2 focus:ring-[#0f0f0f]/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">全部状态</option>
            <option value="false">未观看</option>
            <option value="true">已观看</option>
          </select>
        </div>

        <div>
          <label htmlFor="interest-filter" className="mb-2 block text-sm font-medium text-[#0f0f0f]">
            兴趣状态
          </label>
          <select
            id="interest-filter"
            disabled={disabled}
            value={filters.notInterested === undefined ? '' : String(filters.notInterested)}
            onChange={(event) =>
              onFilterChange({
                notInterested: event.target.value === '' ? undefined : event.target.value === 'true',
              })
            }
            className="w-full rounded-xl border border-[#d3d3d3] bg-white px-4 py-3 text-[#0f0f0f] outline-none transition focus:border-[#0f0f0f] focus:ring-2 focus:ring-[#0f0f0f]/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">全部状态</option>
            <option value="false">感兴趣</option>
            <option value="true">不感兴趣</option>
          </select>
        </div>
      </div>
    </motion.div>
  );
};

export default FilterBar;
