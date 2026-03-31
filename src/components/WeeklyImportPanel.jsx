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
      <DialogTrigger asChild>
        <Button type="button" className="h-11 rounded-full bg-[#0f0f0f] px-5 text-white hover:bg-black">
          <Database className="mr-2 h-4 w-4" />
          导入一期数据
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] w-[calc(100vw-24px)] max-w-4xl overflow-y-auto rounded-[28px] border-[#e5e5e5] bg-white p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>批量导入每周必看</DialogTitle>
          <DialogDescription>把接口 JSON 粘贴进来后先校验预览，再执行导入。</DialogDescription>
        </DialogHeader>

        <div className="rounded-3xl bg-[#f8f8f8] p-4 text-sm text-[#606060]">
          <div className="font-semibold text-[#0f0f0f]">更新规则</div>
          <div className="mt-2">1. 按 `config.number` 识别期数。</div>
          <div className="mt-1">2. 按 `bvid` 去重，新增缺失视频。</div>
          <div className="mt-1">3. 已存在视频只更新基础信息，保留状态字段。</div>
        </div>

        <div className="mt-5">
          <label htmlFor="weekly-import-json" className="mb-2 block text-sm font-medium text-[#0f0f0f]">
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
            className="min-h-[220px] rounded-3xl border-[#d3d3d3] bg-white px-4 py-4 font-mono text-[11px] leading-6 text-[#0f0f0f] shadow-none sm:min-h-[320px] sm:text-xs"
            disabled={isImporting}
          />
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={handleValidate}
            disabled={!rawText.trim() || isImporting}
            className="rounded-full border-[#d3d3d3]"
          >
            校验并预览
          </Button>
          <Button
            type="button"
            onClick={handleImport}
            disabled={!rawText.trim() || isImporting}
            className="rounded-full bg-[#0f0f0f] text-white hover:bg-black"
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
            <div className="rounded-3xl bg-[#f8f8f8] p-4">
              <div className="text-xs uppercase tracking-[0.2em] text-[#909090]">期数</div>
              <div className="mt-2 text-2xl font-bold text-[#0f0f0f]">第{preview.week.number}期</div>
              <div className="mt-1 text-sm text-[#606060]">{preview.week.label || preview.week.name}</div>
            </div>
            <div className="rounded-3xl bg-[#f8f8f8] p-4 md:col-span-2">
              <div className="text-xs uppercase tracking-[0.2em] text-[#909090]">主题</div>
              <div className="mt-2 text-lg font-bold text-[#0f0f0f]">{preview.week.subject || '未提供主题'}</div>
              <div className="mt-1 text-sm text-[#606060]">{preview.week.reminder || '无提醒文案'}</div>
            </div>
            <div className="rounded-3xl bg-[#f8f8f8] p-4">
              <div className="text-xs uppercase tracking-[0.2em] text-[#909090]">视频数</div>
              <div className="mt-2 text-2xl font-bold text-[#0f0f0f]">{preview.videos.length}</div>
              <div className="mt-1 text-sm text-[#606060]">将由后端按 `bvid` 去重写库</div>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

export default WeeklyImportPanel;
