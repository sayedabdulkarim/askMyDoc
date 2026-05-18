import axios from "axios";
import type { UploadedDoc } from "../types";

const api = axios.create({ baseURL: "/api" });

export async function uploadPDF(file: File): Promise<UploadedDoc> {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post<UploadedDoc>("/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 120_000,
  });
  return data;
}

export async function askQuestion(question: string, doc_id: string): Promise<string> {
  const { data } = await api.post<{ answer: string }>("/ask", { question, doc_id }, { timeout: 60_000 });
  return data.answer;
}
