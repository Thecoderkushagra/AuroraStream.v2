import React from 'react';
import { Video, UploadCloud, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export const StudioDashboardPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-600/20 flex items-center justify-center">
            <Video className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Creator Studio</h1>
            <p className="text-xs text-[#71717a]">Manage video uploads, processing pipeline status, and metadata</p>
          </div>
        </div>
        <Button variant="brand" className="gap-2">
          <Plus className="w-4 h-4" />
          <span>Upload Video</span>
        </Button>
      </div>

      <div className="bg-[#121215] border border-[#27272a] rounded-2xl p-12 flex flex-col items-center justify-center text-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
          <UploadCloud className="w-8 h-8 text-blue-400" />
        </div>
        <h2 className="text-lg font-bold text-white">Direct-to-S3 Presigned Ingestion</h2>
        <p className="text-xs text-[#a1a1aa] max-w-md">
          Upload video binaries directly to MinIO Object Storage, triggering FFmpeg ABR transcoding and Kafka distribution.
        </p>
        <div className="flex items-center gap-2 mt-2">
          <Badge variant="active">Catalog Service :8082</Badge>
          <Badge variant="brand">Transcoder Worker :8084</Badge>
        </div>
      </div>
    </div>
  );
};
