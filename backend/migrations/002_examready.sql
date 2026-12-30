-- ExamReady saved answers table with Row Level Security
CREATE TABLE IF NOT EXISTS public.examready_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT 'General',
    exam_type TEXT NOT NULL DEFAULT 'ESE',
    marks INTEGER NOT NULL DEFAULT 6,
    answer_json JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_examready_answers_user_id
    ON public.examready_answers(user_id, created_at DESC);

ALTER TABLE public.examready_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own examready answers"
    ON public.examready_answers
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
