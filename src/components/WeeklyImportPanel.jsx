import { useState } from 'react';
import { Database, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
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
    <Dialog>
      <div className="glass-panel rounded-[28px] p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
              <Database className="h-4 w-4" />
              一期导入
            </div>
            <h2 className="mt-3 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">导入入口改为弹窗</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              首页只保留轻量入口。点击按钮后在弹窗里粘贴接口 JSON、校验预览并执行导入，避免长期占据首屏空间。
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:items-end">
            <div className="rounded-3xl bg-slate-50/80 p-4 text-sm text-slate-600 shadow-sm">
              <div className="font-semibold text-slate-800">导入规则</div>
              <div className="mt-2">按 `config.number` 识别期数，按 `bvid` 去重。</div>
            </div>
            <DialogTrigger asChild>
              <Button type="button" className="rounded-full bg-emerald-600 px-5 text-white hover:bg-emerald-700">
                <Upload className="mr-2 h-4 w-4" />
                打开导入弹窗
              </Button>
            </DialogTrigger>
          </div>
        </div>
      </div>

      <DialogContent className="max-h-[90vh] w-[calc(100vw-24px)] max-w-4xl overflow-y-auto rounded-[28px] border-white/70 bg-[#f9fbff] p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>批量导入每周必看</DialogTitle>
          <DialogDescription>把接口 JSON 粘贴进来后先校验预览，再执行导入。</DialogDescription>
        </DialogHeader>

        <div className="rounded-3xl bg-white/80 p-4 text-sm text-slate-600 shadow-sm">
          <div className="font-semibold text-slate-800">更新规则</div>
          <div className="mt-2">1. 按 `config.number` 识别期数。</div>
          <div className="mt-1">2. 按 `bvid` 去重，新增缺失视频。</div>
          <div className="mt-1">3. 已存在视频只更新基础信息，保留状态字段。</div>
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
            className="min-h-[220px] rounded-3xl border-white/70 bg-white/90 px-4 py-4 font-mono text-[11px] leading-6 text-slate-700 shadow-sm sm:min-h-[320px] sm:text-xs"
            disabled={isImporting}
          />
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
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
            <div className="rounded-3xl bg-white/80 p-4 shadow-sm">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-400">期数</div>
              <div className="mt-2 text-2xl font-black text-slate-900">第{preview.week.number}期</div>
              <div className="mt-1 text-sm text-slate-500">{preview.week.label || preview.week.name}</div>
            </div>
            <div className="rounded-3xl bg-white/80 p-4 shadow-sm md:col-span-2">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-400">主题</div>
              <div className="mt-2 text-lg font-bold text-slate-900">{preview.week.subject || '未提供主题'}</div>
              <div className="mt-1 text-sm text-slate-500">{preview.week.reminder || '无提醒文案'}</div>
            </div>
            <div className="rounded-3xl bg-white/80 p-4 shadow-sm">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-400">视频数</div>
              <div className="mt-2 text-2xl font-black text-slate-900">{preview.videos.length}</div>
              <div className="mt-1 text-sm text-slate-500">将由后端按 `bvid` 去重写库</div>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

export default WeeklyImportPanel;
