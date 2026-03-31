import { useMemo, useState } from 'react';
import { Check, ChevronDown, Filter, Search } from 'lucide-react';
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
      <label className="mb-2 block text-sm font-medium text-[#0f0f0f]">{label}</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            className="h-12 w-full justify-between rounded-xl border-[#d3d3d3] bg-white px-4 text-left font-normal text-[#0f0f0f] hover:bg-white"
          >
            <span className={`truncate ${selected ? 'text-[#0f0f0f]' : 'text-[#606060]'}`}>
              {selected?.label || placeholder}
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 text-[#606060]" />
          </Button>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] min-w-[280px] rounded-2xl border-[#e5e5e5] p-0">
          <Command className="rounded-2xl bg-white">
            <div className="border-b border-[#f0f0f0] px-3 py-2">
              <div className="mb-2 inline-flex items-center gap-2 text-xs font-medium text-[#606060]">
                <Search className="h-3.5 w-3.5" />
                搜索并选择
              </div>
              <CommandInput placeholder={searchPlaceholder} className="h-10 border-0 px-0" />
            </div>

            <CommandList className="max-h-72">
              <CommandEmpty className="py-8 text-sm text-[#606060]">没有匹配项</CommandEmpty>
              <CommandGroup>
                <CommandItem
                  value={`all-${label}`}
                  onSelect={() => {
                    onChange('');
                    setOpen(false);
                  }}
                  className="rounded-xl px-3 py-3 text-[#0f0f0f] data-[selected=true]:bg-[#f2f2f2] data-[selected=true]:text-[#0f0f0f]"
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
                    className="rounded-xl px-3 py-3 text-[#0f0f0f] data-[selected=true]:bg-[#f2f2f2] data-[selected=true]:text-[#0f0f0f]"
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
    <label className="mb-2 block text-sm font-medium text-[#0f0f0f]">{label}</label>
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isActive = value === option.value;

        return (
          <button
            key={option.label}
            type="button"
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              isActive
                ? 'bg-[#0f0f0f] text-white'
                : 'bg-[#f2f2f2] text-[#0f0f0f] hover:bg-[#e5e5e5]'
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  </div>
);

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
      <div className="mb-5 flex items-start gap-3 sm:items-center">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ff0000] text-white">
          <Filter className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-[#0f0f0f]">筛选内容</h3>
          <p className="text-sm text-[#606060]">分类和期数支持搜索，状态改成直接点击切换。</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-4">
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
    </motion.div>
  );
};

export default FilterBar;
