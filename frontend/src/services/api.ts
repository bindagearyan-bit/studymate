import { supabase } from './supabase';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status = 500, code = 'API_ERROR', details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const CACHE_TTL_MS = 15000;
const getCache = new Map<string, { expiresAt: number; data: unknown }>();
const CACHEABLE_PATHS = new Set(['/users/me', '/collections', '/analytics/overview']);

export function clearApiCache(): void {
  getCache.clear();
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  _retried = false
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  if (method === 'GET' && CACHEABLE_PATHS.has(path)) {
    const cached = getCache.get(path);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
  } else if (method !== 'GET') {
    getCache.clear();
  }

  const authHeaders = await getAuthHeaders();
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...authHeaders,
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers as Record<string, string> | undefined),
  };

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 120000);
  const externalSignal = options.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch (err) {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError(
        externalSignal?.aborted
          ? 'Request cancelled.'
          : 'AI generation is taking longer than expected. Please try again.',
        504,
        externalSignal?.aborted ? 'CANCELLED' : 'GEMINI_TIMEOUT'
      );
    }
    throw new ApiError(
      "We couldn't connect to the AI service. Please try again.",
      0,
      'NETWORK_ERROR'
    );
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }

  if (response.status === 401 && !_retried && supabase) {
    const { data, error } = await supabase.auth.refreshSession();
    if (!error && data.session) {
      return apiRequest<T>(path, options, true);
    }
  }

  if (!response.ok) {
    let errPayload: { error?: { code?: string; message?: string; details?: unknown }; detail?: string } = {};
    try {
      errPayload = await response.json();
    } catch {
      // ignore parse failure
    }
    const message =
      errPayload?.error?.message ||
      errPayload?.detail ||
      `Request failed (${response.status})`;
    const code = errPayload?.error?.code || `HTTP_${response.status}`;
    throw new ApiError(message, response.status, code, errPayload?.error?.details);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data = (await response.json()) as T;
  if (method === 'GET' && CACHEABLE_PATHS.has(path)) {
    getCache.set(path, { expiresAt: Date.now() + CACHE_TTL_MS, data });
  }
  return data;
}

export interface UserProfile {
  id: string;
  email?: string;
  full_name: string;
  avatar_url?: string | null;
  xp_total: number;
  streak_days: number;
  last_study_date?: string | null;
}

export interface Flashcard {
  id: string;
  set_id: string;
  question: string;
  answer: string;
  simple_explanation: string;
  example: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  created_at?: string;
}

export interface Collection {
  id: string;
  title: string;
  topic: string;
  description?: string | null;
  card_count: number;
  mastered_count: number;
  color_token?: string;
  created_at: string;
}

export interface MemeAttachment {
  id: string;
  flashcard_id: string;
  keywords: string[];
  image_url?: string | null;
  source_attribution?: string | null;
  caption: string;
  concept_explanation: string;
  is_fallback: boolean;
  topic?: string;
  question?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_index?: number;
  explanation?: string;
  topic?: string;
}

export interface Quiz {
  id: string;
  title: string;
  set_id?: string | null;
  questions: QuizQuestion[];
  created_at: string;
}

export interface QuizAttemptResult {
  attempt_id: string;
  quiz_id: string;
  score: number;
  total_questions: number;
  accuracy_percent: number;
  xp_earned: number;
  results: Array<{
    question_id: string;
    selected_index: number;
    correct_index: number;
    is_correct: boolean;
    explanation: string;
  }>;
}

export interface AnalyticsOverview {
  total_flashcards: number;
  mastered_flashcards: number;
  due_today: number;
  upcoming_revisions: number;
  completed_revisions: number;
  revision_accuracy: number;
  quiz_accuracy: number;
  streak_days: number;
  xp_total: number;
  daily_activity: Array<{ day: string; cards: number; minutes: number }>;
  topic_performance: Array<{ topic: string; mastery_percent: number; card_count: number }>;
  retention_curve: Array<{ day: string; retention: number }>;
}

export const api = {
  getMe: () => apiRequest<UserProfile>('/users/me'),
  updateMe: (data: Partial<Pick<UserProfile, 'full_name' | 'avatar_url'>>) =>
    apiRequest<UserProfile>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  generateFlashcards: (formData: FormData) =>
    apiRequest<{
      set: Collection;
      flashcards: Flashcard[];
      xp_earned: number;
      page_count?: number;
      word_count?: number;
    }>('/flashcards/generate', { method: 'POST', body: formData }),
  getFlashcards: (setId?: string) =>
    apiRequest<Flashcard[]>(
      setId ? `/flashcards?set_id=${encodeURIComponent(setId)}` : '/flashcards'
    ),
  getFlashcard: (id: string) => apiRequest<Flashcard>(`/flashcards/${id}`),
  deleteFlashcard: (id: string) =>
    apiRequest<void>(`/flashcards/${id}`, { method: 'DELETE' }),

  getCollections: () => apiRequest<Collection[]>('/collections'),
  createCollection: (data: { title: string; topic: string; description?: string }) =>
    apiRequest<Collection>('/collections', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateCollection: (id: string, data: Partial<{ title: string; topic: string; description: string }>) =>
    apiRequest<Collection>(`/collections/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteCollection: (id: string) =>
    apiRequest<void>(`/collections/${id}`, { method: 'DELETE' }),

  generateMeme: (flashcardId: string) =>
    apiRequest<MemeAttachment>(`/mememind/generate`, {
      method: 'POST',
      body: JSON.stringify({ flashcard_id: flashcardId }),
    }),
  getMemes: () => apiRequest<MemeAttachment[]>('/mememind'),
  getRealMemeFeed: () =>
    apiRequest<Array<{ title: string; url: string; subreddit: string }>>('/mememind/feed'),

  generateQuiz: (data: { set_id?: string; topic?: string; count?: number }) =>
    apiRequest<Quiz>('/quizzes/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  submitQuiz: (quizId: string, answers: Array<{ question_id: string; selected_index: number }>) =>
    apiRequest<QuizAttemptResult>(`/quizzes/${quizId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),
  getQuizHistory: () =>
    apiRequest<Array<{ id: string; quiz_title: string; score: number; total_questions: number; completed_at: string }>>(
      '/quizzes/history'
    ),

  getAnalyticsOverview: () => apiRequest<AnalyticsOverview>('/analytics/overview'),
  getDueRevisions: () => apiRequest<Flashcard[]>('/revision/due'),
  submitReview: (flashcardId: string, rating: 'again' | 'hard' | 'good' | 'easy') =>
    apiRequest<{ next_review_at: string; interval_days: number; mastery_status: string; xp_earned: number }>(
      '/revision/review',
      {
        method: 'POST',
        body: JSON.stringify({ flashcard_id: flashcardId, rating }),
      }
    ),
};
