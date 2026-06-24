import { useMemo, useState } from 'react';
import { Check, ChevronDown, Filter, Search, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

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

const FilterSelect = ({ label, placeholder, value, onChange, options, disabled = false, searchPlaceholder }) => {
  const [open, setOpen] = useState(false);

  const selected = useMemo(
    () => options.find((item) => String(item.value) === String(value ?? '')),
    [options, value]
  );

  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-[#334155]">{label}</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            className="h-12 w-full justify-between rounded-2xl border-[#d9e2ef] bg-white px-4 text-left font-normal text-[#0f172a] shadow-[0_8px_20px_rgba(148,163,184,0.08)] hover:bg-white"
          >
            <span className={`truncate ${selected ? 'text-[#0f172a]' : 'text-[#64748b]'}`}>
              {selected?.label || placeholder}
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 text-[#64748b]" />
          </Button>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] min-w-[280px] rounded-2xl border-[#e5edf7] p-0">
          <Command className="rounded-2xl bg-white">
            <div className="border-b border-[#f0f4f9] px-3 py-2">
              <div className="mb-2 inline-flex items-center gap-2 text-xs font-medium text-[#64748b]">
                <Search className="h-3.5 w-3.5" />
                搜索并选择
              </div>
              <CommandInput placeholder={searchPlaceholder} className="h-10 border-0 px-0" />
            </div>

            <CommandList className="max-h-72">
              <CommandEmpty className="py-8 text-sm text-[#64748b]">没有匹配项</CommandEmpty>
              <CommandGroup>
                <CommandItem
                  value={`all-${label}`}
                  onSelect={() => {
                    onChange('');
                    setOpen(false);
                  }}
                  className="rounded-xl px-3 py-3 text-[#0f172a] data-[selected=true]:bg-[#f5f7fb] data-[selected=true]:text-[#0f172a]"
                >
                  <div className="flex w-full items-center justify-between">
                    <span>{placeholder}</span>
                    {!selected ? <Check className="h-4 w-4" /> : null}
                  </div>
                </CommandItem>

                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={`${option.label} ${option.value}`}
                    onSelect={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                    className="rounded-xl px-3 py-3 text-[#0f172a] data-[selected=true]:bg-[#f5f7fb] data-[selected=true]:text-[#0f172a]"
                  >
                    <div className="flex w-full items-center justify-between gap-3">
                      <span className="truncate">{option.label}</span>
                      {selected?.value === option.value ? <Check className="h-4 w-4 shrink-0" /> : null}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};

const SegmentedFilter = ({ label, value, onChange, options, disabled = false }) => (
  <div>
    <label className="mb-2 block text-sm font-semibold text-[#334155]">{label}</label>
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isActive = value === option.value;

        return (
          <button
            key={option.label}
            type="button"
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              isActive
                ? 'bg-[#ff6f96] text-white shadow-[0_10px_22px_rgba(255,111,150,0.24)]'
                : 'bg-white text-[#475569] shadow-[0_8px_18px_rgba(148,163,184,0.1)] hover:bg-[#f8fbff]'
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  </div>
);

const FilterBar = ({
  filters,
  onFilterChange,
  weeks,
  categories = [],
  disabled = false,
  collapsed = false,
  onToggleCollapse,
  compact = false,
}) => {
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

  if (compact) {
    return (
      <motion.section
        className="rounded-[16px] bg-[#f6f7f8] p-3 sm:p-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.28 }}
      >
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-4">
          <FilterSelect
            label="期数"
            placeholder="全部期数"
            value={filters.weekId || ''}
            onChange={(nextValue) => onFilterChange({ weekId: nextValue })}
            options={weekOptions}
            disabled={disabled}
            searchPlaceholder="搜索期数..."
          />

          <FilterSelect
            label="分类"
            placeholder="全部分类"
            value={filters.category || ''}
            onChange={(nextValue) => onFilterChange({ category: nextValue })}
            options={categoryOptions}
            disabled={disabled}
            searchPlaceholder="搜索分类..."
          />

          <SegmentedFilter
            label="观看状态"
            value={filters.watched}
            disabled={disabled}
            onChange={(nextValue) => onFilterChange({ watched: nextValue })}
            options={[
              { label: '全部', value: undefined },
              { label: '未观看', value: false },
              { label: '已观看', value: true },
            ]}
          />

          <SegmentedFilter
            label="兴趣状态"
            value={filters.notInterested}
            disabled={disabled}
            onChange={(nextValue) => onFilterChange({ notInterested: nextValue })}
            options={[
              { label: '全部', value: undefined },
              { label: '感兴趣', value: false },
              { label: '不感兴趣', value: true },
            ]}
          />
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      className="overflow-hidden rounded-[28px] border border-white/70 bg-[linear-gradient(135deg,rgba(255,255,255,0.92),rgba(236,246,255,0.88))] shadow-[0_24px_60px_rgba(148,163,184,0.18)]"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08, duration: 0.28 }}
    >
      <button
        type="button"
        onClick={onToggleCollapse}
        className="flex w-full items-center justify-between gap-4 px-6 py-6 text-left"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#ff6f96] text-white shadow-[0_14px_30px_rgba(255,111,150,0.28)]">
            <Filter className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-[20px] font-extrabold text-[#1f2937]">筛选条件</h3>
              <Sparkles className="h-5 w-5 text-[#f5b700]" />
            </div>
            <p className="mt-1 text-sm text-[#64748b]">按分区、期数、观看状态和兴趣状态快速过滤内容。</p>
          </div>
        </div>
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#64748b] shadow-[0_12px_26px_rgba(148,163,184,0.16)]">
          <ChevronDown className={`h-6 w-6 transition-transform ${collapsed ? '' : 'rotate-180'}`} />
        </span>
      </button>

      {!collapsed ? (
        <div className="grid grid-cols-1 gap-4 border-t border-white/70 px-6 pb-6 pt-5 lg:grid-cols-2 xl:grid-cols-4">
          <FilterSelect
            label="期数"
            placeholder="全部期数"
            value={filters.weekId || ''}
            onChange={(nextValue) => onFilterChange({ weekId: nextValue })}
            options={weekOptions}
            disabled={disabled}
            searchPlaceholder="搜索期数..."
          />

          <FilterSelect
            label="分类"
            placeholder="全部分类"
            value={filters.category || ''}
            onChange={(nextValue) => onFilterChange({ category: nextValue })}
            options={categoryOptions}
            disabled={disabled}
            searchPlaceholder="搜索分类..."
          />

          <SegmentedFilter
            label="观看状态"
            value={filters.watched}
            disabled={disabled}
            onChange={(nextValue) => onFilterChange({ watched: nextValue })}
            options={[
              { label: '全部', value: undefined },
              { label: '未观看', value: false },
              { label: '已观看', value: true },
            ]}
          />

          <SegmentedFilter
            label="兴趣状态"
            value={filters.notInterested}
            disabled={disabled}
            onChange={(nextValue) => onFilterChange({ notInterested: nextValue })}
            options={[
              { label: '全部', value: undefined },
              { label: '感兴趣', value: false },
              { label: '不感兴趣', value: true },
            ]}
          />
        </div>
      ) : null}
    </motion.section>
  );
};

export default FilterBar;
