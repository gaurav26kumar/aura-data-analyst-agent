import { supabase } from "./supabase";
import type { Engine } from "./llm";

export interface HistoryEntry {
  id: string;
  dataset_name: string;
  question: string;
  engine: Engine;
  code: string | null;
  result_summary: string;
  answer_summary: string | null;
  created_at: string;
}

interface SaveHistoryArgs {
  userId: string;
  datasetName: string;
  question: string;
  engine: Engine;
  code: string | null;
  resultSummary: string;
  answerSummary: string | null;
}

export async function saveHistoryEntry(args: SaveHistoryArgs): Promise<void> {
  if (!supabase) throw Error("History unavailable");
  const {error} = await supabase.from("conversation_history").insert({
      user_id: args.userId,
      dataset_name: args.datasetName,
      question: args.question,
      engine: args.engine,
      code: args.code,
      result_summary: args.resultSummary,
      answer_summary: args.answerSummary,
    });
  if (error) throw error;
}

export async function fetchHistory(userId: string): Promise<HistoryEntry[]> {
  if (!supabase) throw Error("History unavailable");
  const { data, error } = await supabase.from("conversation_history")
    .select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(200);
  if (error) throw error;
  return data;
}

export async function deleteHistoryEntry(id: string): Promise<void> {
  if (!supabase) throw Error("History unavailable");
  const { error } = await supabase.from("conversation_history").delete().eq("id", id).select("id").single();
  if (error) throw error;
}
