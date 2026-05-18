import { useCallback, useRef, useState } from "react";
import { LoadingSpinner } from "./LoadingSpinner";

interface Props {
  onUpload: (file: File) => Promise<void>;
  isUploading: boolean;
}

export function FileUpload({ onUpload, isUploading }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      if (file.type !== "application/pdf") {
        setError("Please upload a PDF file.");
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        setError("File too large. Max 50MB.");
        return;
      }
      try {
        await onUpload(file);
      } catch {
        setError("Upload failed. Please try again.");
      }
    },
    [onUpload]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      e.target.value = "";
    },
    [handleFile]
  );

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`
          flex h-52 w-full max-w-lg flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed
          transition-all duration-200
          ${isDragging ? "border-indigo-500 bg-indigo-950/30 scale-[1.02]" : "border-zinc-700 bg-zinc-800/50 hover:border-indigo-500 hover:bg-zinc-800"}
          ${isUploading ? "cursor-not-allowed opacity-60" : "cursor-pointer"}
        `}
      >
        {isUploading ? (
          <>
            <LoadingSpinner size="lg" />
            <div className="text-center">
              <p className="font-semibold text-zinc-200">Processing your PDF...</p>
              <p className="text-sm text-zinc-500">Chunking & creating embeddings</p>
            </div>
          </>
        ) : (
          <>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600/20">
              <svg className="h-7 w-7 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div className="text-center">
              <p className="font-semibold text-zinc-200">
                Drop your PDF here, or <span className="text-indigo-400">browse</span>
              </p>
              <p className="mt-1 text-sm text-zinc-500">PDF files up to 50MB</p>
            </div>
          </>
        )}
      </button>

      <input ref={inputRef} type="file" accept=".pdf,application/pdf" className="hidden" onChange={onInputChange} />

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-red-950 px-4 py-2 text-sm text-red-400 border border-red-900">
          <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}
    </div>
  );
}
