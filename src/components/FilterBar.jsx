import { Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { categoryGroups, orderDisplayCategories } from '@/features/videos/categoryTaxonomy';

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

const FilterBar = ({ filters, onFilterChange, categories, weeks, disabled = false }) => {
  const weekOptions = dedupeByValue(
    weeks.map((week) => ({
      value: week.number,
      label: week.name || `第${week.number}期`,
    }))
  );

  const categoryOptions = dedupeByValue(
    orderDisplayCategories(categories).map((category) => ({
      value: category,
      label: category,
    }))
  );

  return (
    <motion.div
      className="glass-panel rounded-[24px] p-4 md:p-5"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.4 }}
    >
      <div className="mb-4 flex items-center">
        <div className="soft-ring flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white">
          <Filter className="h-5 w-5" />
        </div>
        <div className="ml-3">
          <h3 className="text-lg font-semibold text-slate-800">筛选条件</h3>
          <p className="text-sm text-slate-500">使用 URL 查询参数保持筛选状态可分享、可回退</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div>
          <label htmlFor="week-filter" className="mb-2 block text-sm font-medium text-slate-700">
            期数
          </label>
          <select
            id="week-filter"
            disabled={disabled}
            value={filters.weekId || ''}
            onChange={(event) => onFilterChange({ weekId: event.target.value })}
            className="interactive-lift w-full rounded-2xl border border-white/70 bg-white/85 px-4 py-3 text-slate-700 shadow-sm outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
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
          <label htmlFor="category-filter" className="mb-2 block text-sm font-medium text-slate-700">
            分类
          </label>
          <select
            id="category-filter"
            disabled={disabled}
            value={filters.category || ''}
            onChange={(event) => onFilterChange({ category: event.target.value })}
            className="interactive-lift w-full rounded-2xl border border-white/70 bg-white/85 px-4 py-3 text-slate-700 shadow-sm outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">全部分类</option>
            {categoryOptions.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
          <div className="mt-3 rounded-2xl bg-slate-50/80 p-3 text-xs text-slate-500">
            <div className="font-medium text-slate-600">当前按大类筛选</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {categoryGroups.map((group) => (
                <span key={group.label} className="rounded-full bg-white px-2.5 py-1 text-slate-500 shadow-sm">
                  {group.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="watched-filter" className="mb-2 block text-sm font-medium text-slate-700">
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
            className="interactive-lift w-full rounded-2xl border border-white/70 bg-white/85 px-4 py-3 text-slate-700 shadow-sm outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">全部状态</option>
            <option value="false">未观看</option>
            <option value="true">已观看</option>
          </select>
        </div>

        <div>
          <label htmlFor="interest-filter" className="mb-2 block text-sm font-medium text-slate-700">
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
            className="interactive-lift w-full rounded-2xl border border-white/70 bg-white/85 px-4 py-3 text-slate-700 shadow-sm outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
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
