import { Loader2 } from 'lucide-react';

const LoadingState = ({ label = '加载中...' }) => (
  <div className="flex min-h-64 items-center justify-center">
    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
    <span className="ml-2 text-slate-600">{label}</span>
  </div>
);

export default LoadingState;
