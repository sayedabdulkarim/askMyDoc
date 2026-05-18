import { useCallback, useEffect, useRef, useState } from "react";
import type { Message, UploadedDoc } from "../types";
import { Message as MessageBubble } from "./Message";
import { LoadingSpinner } from "./LoadingSpinner";
import { askQuestion } from "../api/client";

interface Props {
  doc: UploadedDoc;
  onReset: () => void;
}

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content: "Hello! I've processed your document. Ask me anything about it and I'll answer based on its content.",
  timestamp: new Date(),
};

export function ChatInterface({ doc, onReset }: Props) {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAsking]);

  const sendMessage = useCallback(async () => {
    const question = input.trim();
    if (!question || isAsking) return;

    setError(null);
    setInput("");

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: question,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsAsking(true);

    try {
      const answer = await askQuestion(question, doc.doc_id);
      const aiMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: answer,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch {
      setError("Failed to get an answer. Please try again.");
    } finally {
      setIsAsking(false);
      inputRef.current?.focus();
    }
  }, [input, isAsking, doc.doc_id]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Doc info bar */}
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600/20">
            <svg className="h-5 w-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-white truncate max-w-[200px] sm:max-w-xs">{doc.filename}</p>
            <p className="text-xs text-zinc-500">{doc.chunks} chunks indexed</p>
          </div>
        </div>
        <button
          onClick={onReset}
          className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 border border-zinc-700 hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
        >
          Upload new PDF
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-4 bg-zinc-950">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {isAsking && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-sm font-semibold text-zinc-300">
              AI
            </div>
            <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm bg-zinc-900 border border-zinc-800 px-4 py-3">
              <LoadingSpinner size="sm" />
              <span className="text-sm text-zinc-500">Thinking...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-950 px-4 py-2 text-sm text-red-400 border border-red-900">
            <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-zinc-800 bg-zinc-900 p-4">
        <div className="flex items-end gap-3 rounded-xl bg-zinc-800 px-4 py-3 ring-1 ring-zinc-700 focus-within:ring-2 focus-within:ring-indigo-500 transition-all">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask a question about your document..."
            rows={1}
            disabled={isAsking}
            className="flex-1 resize-none bg-transparent text-sm text-zinc-100 placeholder-zinc-500 outline-none disabled:opacity-50"
            style={{ maxHeight: "120px" }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isAsking}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white transition-all hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Send"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <p className="mt-2 text-center text-xs text-zinc-600">
          Press <kbd className="rounded bg-zinc-800 px-1 py-0.5 font-mono text-xs text-zinc-400">Enter</kbd> to send · <kbd className="rounded bg-zinc-800 px-1 py-0.5 font-mono text-xs text-zinc-400">Shift+Enter</kbd> for new line
        </p>
      </div>
    </div>
  );
}
