const EmptyState = ({ title = '暂无内容', description = '当前条件下没有可展示的数据。' }) => (
  <div className="rounded-[24px] border border-dashed border-slate-200 bg-white/50 py-16 text-center">
    <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
    <p className="mt-2 text-slate-500">{description}</p>
  </div>
);

export default EmptyState;
