import React from 'react';
import { Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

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

const FilterBar = ({ filters, onFilterChange, categories, weeks }) => {
  const navigate = useNavigate();

  // ⭐ 数据标准化处理 - 确保是简单值数组
  const weekNumbers = Array.isArray(weeks)
    ? dedupeByValue(weeks.map(w => {
        if (typeof w === 'number' || typeof w === 'string') {
          return { value: w, label: `第${w}期` };
        }

        if (typeof w === 'object') {
          return {
            value: w.number ?? w.weekNumber ?? w.id ?? w.value,
            label: w.name ?? `第${w.number ?? w.weekNumber ?? w.id ?? w.value}期`,
          };
        }

        return null;
      }).filter(Boolean))
    : [];

  const categoryList = Array.isArray(categories)
    ? dedupeByValue(categories.map(c => {
        if (typeof c === 'string' || typeof c === 'number') {
          return { value: c, label: String(c) };
        }

        if (typeof c === 'object' && c) {
          const value = c.name ?? c.category ?? c.value ?? c.id;
          return {
            value,
            label: String(value ?? ''),
          };
        }

        return null;
      }).filter(Boolean))
    : [];

  const handleWeekChange = (event) => {
    const nextWeek = event.target.value;

    if (!nextWeek) {
      onFilterChange({ weekId: null });
      return;
    }

    navigate(`/week/${encodeURIComponent(nextWeek)}`);
  };

  const handleCategoryChange = (event) => {
    const nextCategory = event.target.value;

    if (!nextCategory) {
      onFilterChange({ category: null });
      return;
    }

    navigate(`/category/${encodeURIComponent(nextCategory)}`);
  };

  return (
    <motion.div
      className="glass-panel rounded-[24px] p-4 md:p-5"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.4 }}
    >
      <div className="flex items-center mb-4">
        <div className="soft-ring flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white">
          <Filter className="h-5 w-5" />
        </div>
        <div className="ml-3">
          <h3 className="text-lg font-semibold text-slate-800">筛选条件</h3>
          <p className="text-sm text-slate-500">按期数、分类和状态快速定位内容</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            期数
          </label>
          <select
            value={filters.weekId || ''}
            onChange={handleWeekChange}
            className="interactive-lift w-full rounded-2xl border border-white/70 bg-white/85 px-4 py-3 text-slate-700 shadow-sm outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
          >
            <option value="">全部期数</option>
            {weekNumbers.map(week => (
              <option key={week.value} value={week.value}>{week.label}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            分类
          </label>
          <select
            value={filters.category || ''}
            onChange={handleCategoryChange}
            className="interactive-lift w-full rounded-2xl border border-white/70 bg-white/85 px-4 py-3 text-slate-700 shadow-sm outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
          >
            <option value="">全部分类</option>
            {categoryList.map(category => (
              <option key={category.value} value={category.value}>{category.label}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            观看状态
          </label>
          <select
            value={filters.isWatched !== undefined ? filters.isWatched : ''}
            onChange={(e) => onFilterChange({ isWatched: e.target.value !== '' ? e.target.value === 'true' : undefined })}
            className="interactive-lift w-full rounded-2xl border border-white/70 bg-white/85 px-4 py-3 text-slate-700 shadow-sm outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
          >
            <option value="">全部状态</option>
            <option value="false">未观看</option>
            <option value="true">已观看</option>
          </select>
        </div>
        
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            兴趣状态
          </label>
          <select
            value={filters.isNotInterested !== undefined ? filters.isNotInterested : ''}
            onChange={(e) => onFilterChange({ isNotInterested: e.target.value !== '' ? e.target.value === 'true' : undefined })}
            className="interactive-lift w-full rounded-2xl border border-white/70 bg-white/85 px-4 py-3 text-slate-700 shadow-sm outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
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
