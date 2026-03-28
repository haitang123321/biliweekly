const ErrorState = ({ title = '加载失败', message = '请求没有成功返回。', onRetry }) => (
  <div className="glass-panel rounded-[28px] p-8 text-center">
    <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
    <p className="mt-3 text-slate-600">{message}</p>
    {onRetry ? (
      <button
        type="button"
        onClick={onRetry}
        className="interactive-lift mt-5 rounded-full bg-slate-900 px-5 py-2 text-sm font-medium text-white"
      >
        重试
      </button>
    ) : null}
  </div>
);

export default ErrorState;
