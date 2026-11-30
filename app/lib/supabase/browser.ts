"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;
type StudySession = { supabase: SupabaseClient | null; userId: string | null; error: unknown | null };
let studySession: Promise<StudySession> | undefined;

/**
 * O cliente só é criado quando o projeto estiver configurado. Isso mantém o
 * site publicável antes da criação do projeto Supabase e permite um fallback
 * local durante o desenvolvimento.
 */
export function getSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) return null;
  client ??= createClient(url, publishableKey);
  return client;
}

async function resolveStudyUser(): Promise<StudySession> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { supabase: null, userId: null, error: null };

  const { data: { session } } = await supabase.auth.getSession();
  if (session?.user) return { supabase, userId: session.user.id, error: null };

  const { data, error } = await supabase.auth.signInAnonymously();
  return { supabase, userId: data.user?.id ?? null, error };
}

// Slides e questionário montam juntos; compartilhar a promessa evita criar
// duas identidades anônimas durante a primeira renderização.
export function getStudyUserId() {
  studySession ??= resolveStudyUser();
  return studySession;
}
