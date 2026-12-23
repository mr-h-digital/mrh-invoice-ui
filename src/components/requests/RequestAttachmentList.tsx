import { useState } from 'react';
import { Download, Paperclip } from 'lucide-react';
import type { ServiceRequestAttachment } from '../../types/request';
import { serviceRequestService } from '../../services/serviceRequestService';
import { toast } from 'sonner';

interface RequestAttachmentListProps {
  requestId: string;
  attachments: ServiceRequestAttachment[];
}

function formatFileSize(sizeBytes: number) {
  return sizeBytes < 1024 * 1024
    ? `${Math.max(1, Math.round(sizeBytes / 1024))} KB`
    : `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function RequestAttachmentList({ requestId, attachments }: RequestAttachmentListProps) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  async function download(attachment: ServiceRequestAttachment) {
    setDownloadingId(attachment.id);
    try {
      await serviceRequestService.downloadAttachment(requestId, attachment);
    } catch {
      toast.error(`Could not download ${attachment.fileName}`);
    } finally {
      setDownloadingId(null);
    }
  }

  if (attachments.length === 0) return null;

  return (
    <div className="mt-4 space-y-2">
      <p className="text-xs text-slate-500 uppercase tracking-wider">Attachments</p>
      {attachments.map((attachment) => (
        <button
          key={attachment.id}
          type="button"
          onClick={() => download(attachment)}
          disabled={downloadingId !== null}
          className="flex w-full items-center gap-3 rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-left transition hover:border-lime-500/50 disabled:opacity-60"
        >
          <Paperclip size={14} className="shrink-0 text-lime-400" />
          <span className="min-w-0 flex-1 truncate text-sm text-slate-200">{attachment.fileName}</span>
          <span className="shrink-0 text-xs text-slate-500">{formatFileSize(attachment.sizeBytes)}</span>
          <Download size={14} className="shrink-0 text-slate-400" />
        </button>
      ))}
    </div>
  );
}
