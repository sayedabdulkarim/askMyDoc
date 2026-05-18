export type MessageRole = "user" | "assistant";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
}

export interface UploadedDoc {
  doc_id: string;
  filename: string;
  chunks: number;
}

export type AppState = "idle" | "uploading" | "ready" | "asking";
