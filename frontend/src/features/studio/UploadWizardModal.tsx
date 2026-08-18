import React, { useState, useRef } from 'react';
import { studioService } from '@/services/studioService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import {
  UploadCloud,
  X,
  FileVideo,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Tag,
  Loader2,
} from 'lucide-react';
import { toastSuccess, toastError } from '@/utils/toast';

export interface UploadWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type WizardStep = 'SELECT_FILE' | 'METADATA' | 'UPLOADING' | 'COMPLETE';

export const UploadWizardModal: React.FC<UploadWizardModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<WizardStep>('SELECT_FILE');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  // Metadata Form State
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<string>('Technology');
  const [tagInput, setTagInput] = useState<string>('');
  const [tags, setTags] = useState<string[]>(['streaming', 'tech']);
  const [visibility, setVisibility] = useState<'PUBLIC' | 'UNLISTED' | 'PRIVATE'>('PUBLIC');
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('');

  // Upload Progress & Execution State
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdVideoId, setCreatedVideoId] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetForm = () => {
    setStep('SELECT_FILE');
    setSelectedFile(null);
    setTitle('');
    setDescription('');
    setCategory('Technology');
    setTags(['streaming', 'tech']);
    setVisibility('PUBLIC');
    setThumbnailUrl('');
    setUploadProgress(0);
    setErrorMessage(null);
    setCreatedVideoId(null);
  };

  const handleModalClose = () => {
    resetForm();
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const processSelectedFile = (file: File) => {
    setErrorMessage(null);
    if (!file.type.startsWith('video/') && !file.name.match(/\.(mp4|mov|mkv|webm|avi)$/i)) {
      const msg = 'Please select a valid video format (.mp4, .mov, .mkv, .webm)';
      setErrorMessage(msg);
      toastError(msg);
      return;
    }
    // Max 2GB
    if (file.size > 2 * 1024 * 1024 * 1024) {
      const msg = 'File size exceeds maximum allowable limit of 2GB';
      setErrorMessage(msg);
      toastError(msg);
      return;
    }

    setSelectedFile(file);
    setTitle(file.name.replace(/\.[^/.]+$/, ''));
    setStep('METADATA');
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const clean = tagInput.trim().toLowerCase().replace(/^#/, '');
      if (clean && !tags.includes(clean)) {
        setTags([...tags, clean]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleStartUpload = async () => {
    if (!selectedFile) return;
    if (!title.trim()) {
      const msg = 'Please enter a video title';
      setErrorMessage(msg);
      toastError(msg);
      return;
    }

    setErrorMessage(null);
    setStep('UPLOADING');
    setUploadProgress(0);

    try {
      // 1. Request presigned PUT URL from Catalog Service
      const presigned = await studioService.getPresignedUploadUrl({
        filename: selectedFile.name,
        contentType: selectedFile.type || 'video/mp4',
      });

      setCreatedVideoId(presigned.videoId);

      // 2. Direct binary S3 PUT upload with progress tracking
      await studioService.uploadFileToPresignedUrl(
        presigned.uploadUrl,
        selectedFile,
        (percent) => {
          setUploadProgress(percent);
        }
      );

      // 3. Finalize metadata and trigger transactional Outbox Kafka event
      await studioService.updateVideoMetadata(presigned.videoId, {
        title: title.trim(),
        description: description.trim(),
        category,
        tags,
        visibility,
        thumbnailUrl: thumbnailUrl.trim() || undefined,
      });

      setStep('COMPLETE');
      toastSuccess('Video uploaded and queued for processing!');
      onSuccess();
    } catch (err: unknown) {
      console.error('Upload pipeline failed:', err);
      const errMsg = err instanceof Error ? err.message : 'Failed to complete video upload to storage';
      setErrorMessage(errMsg);
      toastError(`Upload failed: ${errMsg}`);
      setStep('METADATA');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-[#121215] border border-[#27272a] rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden flex flex-col gap-6">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-[#27272a] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600/10 border border-blue-600/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">Upload Video</h3>
              <p className="text-[11px] text-[#71717a]">Direct MinIO S3 ingestion & FFmpeg ABR transcoding</p>
            </div>
          </div>

          <button
            onClick={handleModalClose}
            className="p-2 text-[#71717a] hover:text-white hover:bg-[#18181b] rounded-xl transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-900/50 flex items-center gap-3 text-red-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Step 1: File Selection Dropzone */}
        {step === 'SELECT_FILE' && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center text-center gap-4 cursor-pointer transition-all ${
              isDragOver
                ? 'border-blue-500 bg-blue-500/5'
                : 'border-[#3f3f46] hover:border-blue-500/80 bg-[#0d0d10]/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*,.mkv,.mov,.mp4"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <UploadCloud className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Drag and drop video files to upload</h4>
              <p className="text-xs text-[#71717a] mt-1">
                Supported: MP4, MOV, MKV, WebM (up to 2GB)
              </p>
            </div>
            <Button variant="brand" size="sm" className="mt-2">
              Select File
            </Button>
          </div>
        )}

        {/* Step 2: Metadata Form */}
        {step === 'METADATA' && selectedFile && (
          <div className="flex flex-col gap-5 max-h-[60vh] overflow-y-auto pr-1">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0d0d10] border border-[#27272a]">
              <FileVideo className="w-6 h-6 text-sky-400 shrink-0" />
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-white truncate">{selectedFile.name}</span>
                <span className="text-[11px] text-[#71717a]">
                  {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
                </span>
              </div>
            </div>

            <Input
              label="Video Title"
              placeholder="e.g. Distributed Consensus Algorithms Explained"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-xs font-medium text-[#d4d4d8]">Description</label>
              <textarea
                rows={3}
                placeholder="Provide a comprehensive summary of what viewers will learn in this stream..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#0d0d10] border border-[#27272a] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#52525b] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[#d4d4d8]">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#0d0d10] border border-[#27272a] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                >
                  <option value="Technology">Technology</option>
                  <option value="Gaming">Gaming</option>
                  <option value="Music">Music</option>
                  <option value="Education">Education</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Science">Science</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[#d4d4d8]">Visibility</label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as 'PUBLIC' | 'UNLISTED' | 'PRIVATE')}
                  className="w-full bg-[#0d0d10] border border-[#27272a] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                >
                  <option value="PUBLIC">Public (Visible to everyone)</option>
                  <option value="UNLISTED">Unlisted (Direct link only)</option>
                  <option value="PRIVATE">Private (Creator only)</option>
                </select>
              </div>
            </div>

            {/* Tags Input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-[#d4d4d8]">Tags (Press Enter to add)</label>
              <div className="flex flex-wrap items-center gap-2 p-2 bg-[#0d0d10] border border-[#27272a] rounded-xl min-h-[46px]">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#18181b] border border-[#3f3f46] text-xs text-sky-400 font-semibold"
                  >
                    <Tag className="w-3 h-3" />
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="text-[#71717a] hover:text-white ml-1"
                    >
                      &times;
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  placeholder={tags.length === 0 ? 'Type tag and press enter...' : ''}
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  className="bg-transparent text-sm text-white placeholder:text-[#52525b] focus:outline-none flex-1 min-w-[120px]"
                />
              </div>
            </div>

            <Input
              label="Custom Thumbnail URL (Optional)"
              placeholder="https://example.com/thumbnail.jpg"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              helperText="If omitted, an auto-generated thumbnail from 1080p stream will be used."
            />

            <div className="flex items-center justify-between pt-4 border-t border-[#27272a]">
              <Button variant="ghost" size="sm" onClick={() => setStep('SELECT_FILE')}>
                Back
              </Button>
              <Button variant="brand" size="md" onClick={handleStartUpload} className="font-bold">
                Start Ingestion
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Direct S3 Upload Progress Bar */}
        {step === 'UPLOADING' && (
          <div className="flex flex-col items-center justify-center p-10 text-center gap-6">
            <div className="w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-600/20 flex items-center justify-center animate-pulse">
              <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
            </div>

            <div className="w-full max-w-md flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-semibold text-white">
                <span>Uploading direct to MinIO S3 Storage...</span>
                <span>{uploadProgress}%</span>
              </div>
              {/* Progress Bar */}
              <div className="w-full h-3 bg-[#18181b] rounded-full overflow-hidden border border-[#27272a]">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-[#00d4ff] transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <span className="text-[11px] text-[#71717a] mt-1">
                Please do not close this modal while raw media bytes are streaming.
              </span>
            </div>
          </div>
        )}

        {/* Step 4: Transcoding Pipeline Success State */}
        {step === 'COMPLETE' && (
          <div className="flex flex-col items-center justify-center p-8 text-center gap-5">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9 text-emerald-400" />
            </div>

            <div className="flex flex-col gap-1 max-w-md">
              <h4 className="text-xl font-bold text-white tracking-tight">Upload Completed Successfully!</h4>
              <p className="text-xs text-[#a1a1aa] leading-relaxed">
                Raw binary is secured in object storage. The FFmpeg background worker has been dispatched via Kafka to generate 1080p, 720p, and 360p AES-128 HLS chunks.
              </p>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#0d0d10] border border-[#27272a] text-xs">
              <span className="text-[#71717a]">Video ID:</span>
              <code className="text-sky-400 font-mono">{createdVideoId}</code>
              <Badge variant="brand">Status: PROCESSING</Badge>
            </div>

            <Button variant="brand" size="lg" onClick={handleModalClose} className="mt-2 font-bold px-8">
              Go to Studio Dashboard
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
