import { useState } from 'react';
import { Database, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { parseWeeklyImportPayload } from '@/features/videos/videoImport';

const WeeklyImportPanel = ({ onImport, isImporting = false }) => {
  const [rawText, setRawText] = useState('');
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');

  const handleValidate = () => {
    try {
      const nextPreview = parseWeeklyImportPayload(rawText);
      setPreview(nextPreview);
      setError('');
    } catch (validationError) {
      setPreview(null);
      setError(validationError.message || '校验失败');
    }
  };

  const handleImport = () => {
    onImport(rawText);
  };

  return (
    <div className="glass-panel rounded-[28px] p-5 md:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
            <Database className="h-4 w-4" />
            一期导入
          </div>
          <h2 className="mt-3 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">粘贴接口 JSON 后批量入库</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            导入由后端处理。按 `week.number` 写入期信息，按 `bvid` 去重视频；若视频已存在，只更新基础字段，不覆盖你已有的观看状态和备注。
          </p>
        </div>
        <div className="rounded-3xl bg-slate-50/80 p-4 text-sm text-slate-600 shadow-sm lg:max-w-sm">
          <div className="font-semibold text-slate-800">更新规则</div>
          <div className="mt-2">1. 按 `config.number` 识别期数。</div>
          <div className="mt-1">2. 按 `bvid` 去重，新增缺失视频。</div>
          <div className="mt-1">3. 已存在视频只更新基础信息，保留状态字段。</div>
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="weekly-import-json" className="mb-2 block text-sm font-medium text-slate-700">
          接口内容
        </label>
        <Textarea
          id="weekly-import-json"
          value={rawText}
          onChange={(event) => {
            setRawText(event.target.value);
            setError('');
            setPreview(null);
          }}
          placeholder="把整段接口 JSON 粘贴到这里"
          className="min-h-[220px] rounded-3xl border-white/70 bg-white/90 px-4 py-4 font-mono text-[11px] leading-6 text-slate-700 shadow-sm sm:text-xs"
          disabled={isImporting}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleValidate}
          disabled={!rawText.trim() || isImporting}
          className="rounded-full"
        >
          校验并预览
        </Button>
        <Button
          type="button"
          onClick={handleImport}
          disabled={!rawText.trim() || isImporting}
          className="rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <Upload className="mr-2 h-4 w-4" />
          {isImporting ? '导入中...' : '开始导入'}
        </Button>
      </div>

      {error ? (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
      ) : null}

      {preview ? (
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="rounded-3xl bg-slate-50/80 p-4 shadow-sm">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-400">期数</div>
            <div className="mt-2 text-2xl font-black text-slate-900">第{preview.week.number}期</div>
            <div className="mt-1 text-sm text-slate-500">{preview.week.label || preview.week.name}</div>
          </div>
          <div className="rounded-3xl bg-slate-50/80 p-4 shadow-sm md:col-span-2">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-400">主题</div>
            <div className="mt-2 text-lg font-bold text-slate-900">{preview.week.subject || '未提供主题'}</div>
            <div className="mt-1 text-sm text-slate-500">{preview.week.reminder || '无提醒文案'}</div>
          </div>
          <div className="rounded-3xl bg-slate-50/80 p-4 shadow-sm">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-400">视频数</div>
            <div className="mt-2 text-2xl font-black text-slate-900">{preview.videos.length}</div>
            <div className="mt-1 text-sm text-slate-500">将由后端按 `bvid` 去重写库</div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default WeeklyImportPanel;
