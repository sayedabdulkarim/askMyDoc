import { useState, useCallback } from "react";
import type { AppState, UploadedDoc } from "./types";
import { FileUpload } from "./components/FileUpload";
import { ChatInterface } from "./components/ChatInterface";
import { uploadPDF } from "./api/client";

export default function App() {
  const [state, setState] = useState<AppState>("idle");
  const [doc, setDoc] = useState<UploadedDoc | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleUpload = useCallback(async (file: File) => {
    setState("uploading");
    setUploadError(null);
    try {
      const uploaded = await uploadPDF(file);
      setDoc(uploaded);
      setState("ready");
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Upload failed. Check that the backend is running.";
      setUploadError(msg);
      setState("idle");
    }
  }, []);

  const handleReset = useCallback(() => {
    setDoc(null);
    setState("idle");
    setUploadError(null);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white text-sm font-bold">
              A
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-none">AskMyDoc</h1>
              <p className="text-xs text-zinc-400">AI Document Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            Made with{" "}
            <svg className="h-3.5 w-3.5 text-red-500 fill-red-500" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>{" "}
            by Sayed Abdul Karim
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8">
        {state === "ready" && doc ? (
          <div className="flex h-[calc(100vh-10rem)] flex-col rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
            <ChatInterface doc={doc} onReset={handleReset} />
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-white">
                Chat with your PDF
              </h2>
              <p className="mt-2 text-zinc-400 max-w-sm mx-auto">
                Upload any PDF document and ask questions. Answers are grounded in your document using RAG.
              </p>
            </div>

            <div className="w-full max-w-lg rounded-2xl bg-zinc-900 border border-zinc-800 p-6">
              <h3 className="mb-4 text-sm font-semibold text-zinc-300">
                Step 1 — Upload your PDF
              </h3>
              <FileUpload onUpload={handleUpload} isUploading={state === "uploading"} />
              {uploadError && (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-950 px-4 py-2 text-sm text-red-400 border border-red-900">
                  <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  {uploadError}
                </div>
              )}
            </div>

            <div className="flex w-full max-w-lg gap-3">
              {[
                { icon: "📄", title: "Upload PDF", desc: "Drag & drop any PDF" },
                { icon: "🧠", title: "AI Processes", desc: "Chunked & embedded into Pinecone" },
                { icon: "💬", title: "Ask Questions", desc: "AI answers from context" },
              ].map((step) => (
                <div key={step.title} className="flex flex-1 flex-col items-center gap-1 rounded-xl bg-zinc-900 border border-zinc-800 p-4 text-center">
                  <span className="text-2xl">{step.icon}</span>
                  <p className="text-xs font-semibold text-zinc-300">{step.title}</p>
                  <p className="text-xs text-zinc-500">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
