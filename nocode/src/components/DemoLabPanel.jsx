import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { fetchDemoSettings, fetchWatchSyncBatches, runWatchSyncDemo, updateDemoSettings } from '@/features/videos/videoApi';

const DemoLabPanel = () => {
  const queryClient = useQueryClient();
  const [rawPayload, setRawPayload] = useState('');

  const settingsQuery = useQuery({
    queryKey: ['demo-settings'],
    queryFn: fetchDemoSettings,
  });

  const batchesQuery = useQuery({
    queryKey: ['watch-sync-batches'],
    queryFn: () => fetchWatchSyncBatches(0, 10),
  });

  const settingsMutation = useMutation({
    mutationFn: updateDemoSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['demo-settings'] });
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      toast.success('Demo 模式已更新');
    },
  });

  const runMutation = useMutation({
    mutationFn: runWatchSyncDemo,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['watch-sync-batches'] });
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      toast.success(`同步完成，命中 ${result.matchedCount} 条视频`);
    },
    onError: (error) => {
      toast.error(error.message || '同步 demo 执行失败');
    },
  });

  const settings = settingsQuery.data ?? { watchSyncMode: 'manual', interestMode: 'hybrid' };
  const batches = batchesQuery.data?.data ?? [];

  return (
    <section className="rounded-[18px] bg-[#f8fafc] p-4 sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-[#0f172a]">观看同步 / 兴趣策略 Demo</h3>
          <p className="mt-1 text-sm text-[#64748b]">这里是 demo 输入模式，用来对比观看同步方式和兴趣计算规则，不会自动读取当前网页里的 B 站登录 cookie。</p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-4">
          <div className="text-sm font-semibold text-[#334155]">模式切换</div>
          <div className="mt-3 grid gap-3">
            <label className="text-sm text-[#475569]">
              <span className="mb-1 block">观看同步模式</span>
              <select
                value={settings.watchSyncMode}
                onChange={(event) => settingsMutation.mutate({ watchSyncMode: event.target.value })}
                className="h-11 w-full rounded-2xl border border-[#d9e2ef] bg-white px-3"
              >
                <option value="manual">manual</option>
                <option value="history-file">history-file</option>
                <option value="cookie">cookie</option>
                <option value="browser-session">browser-session</option>
              </select>
            </label>

            <label className="text-sm text-[#475569]">
              <span className="mb-1 block">兴趣模式</span>
              <select
                value={settings.interestMode}
                onChange={(event) => settingsMutation.mutate({ interestMode: event.target.value })}
                className="h-11 w-full rounded-2xl border border-[#d9e2ef] bg-white px-3"
              >
                <option value="manual">manual</option>
                <option value="hybrid">hybrid</option>
                <option value="auto">auto</option>
              </select>
            </label>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-4">
          <div className="text-sm font-semibold text-[#334155]">运行观看同步 Demo</div>
          <textarea
            value={rawPayload}
            onChange={(event) => setRawPayload(event.target.value)}
            className="mt-3 min-h-[128px] w-full rounded-2xl border border-[#d9e2ef] px-3 py-3 text-sm"
            placeholder="粘贴 B 站历史 JSON、请求头/登录态示例，或包含 BV 号的文本。当前不会自动读取浏览器中的 B 站 cookie。"
          />
          <button
            type="button"
            onClick={() => runMutation.mutate({ mode: settings.watchSyncMode, rawPayload })}
            className="mt-3 rounded-full bg-[#0f172a] px-4 py-2 text-sm font-medium text-white"
          >
            运行 Demo
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-3xl bg-white p-4">
        <div className="text-sm font-semibold text-[#334155]">最近同步记录</div>
        <div className="mt-3 space-y-2">
          {batches.map((batch) => (
            <div key={batch.id} className="rounded-2xl bg-[#f8fafc] px-3 py-3 text-sm text-[#475569]">
              <div className="font-medium text-[#0f172a]">
                {batch.modeName} / {batch.source}
              </div>
              <div className="mt-1">命中 {batch.matchedCount}，未命中 {batch.unmatchedCount}</div>
              <div className="mt-1 text-xs text-[#94a3b8]">{batch.createdAt?.replace('T', ' ') ?? ''}</div>
            </div>
          ))}
          {batches.length === 0 ? <div className="text-sm text-[#64748b]">暂无同步记录</div> : null}
        </div>
      </div>
    </section>
  );
};

export default DemoLabPanel;
