from typing import Literal
from pydantic import BaseModel, Field


class UserProfileOut(BaseModel):
    id: str
    email: str | None = None
    full_name: str
    avatar_url: str | None = None
    xp_total: int = 0
    streak_days: int = 0
    last_study_date: str | None = None


class UserProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=1, max_length=120)
    avatar_url: str | None = Field(default=None, max_length=500)


class GeneratedFlashcardItem(BaseModel):
    question: str = Field(min_length=3)
    answer: str = Field(min_length=1)
    simple_explanation: str = ""
    example: str = ""
    topic: str = "General"
    difficulty: Literal["easy", "medium", "hard"] = "medium"


class GeneratedFlashcardBatch(BaseModel):
    flashcards: list[GeneratedFlashcardItem]


class CollectionCreate(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    topic: str = Field(default="General", max_length=80)
    description: str | None = Field(default=None, max_length=500)


class CollectionUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    topic: str | None = Field(default=None, max_length=80)
    description: str | None = Field(default=None, max_length=500)


class MemeGenerateRequest(BaseModel):
    flashcard_id: str


class GeneratedMemePayload(BaseModel):
    keywords: list[str] = Field(min_length=1, max_length=5)
    caption: str = Field(min_length=3, max_length=220)
    concept_explanation: str = Field(min_length=5, max_length=400)


class QuizGenerateRequest(BaseModel):
    set_id: str | None = None
    topic: str | None = None
    count: int = Field(default=5, ge=3, le=20)


class GeneratedQuizQuestion(BaseModel):
    question: str = Field(min_length=5)
    options: list[str] = Field(min_length=4, max_length=4)
    correct_index: int = Field(ge=0, le=3)
    explanation: str = ""
    topic: str = "General"


class GeneratedQuizBatch(BaseModel):
    questions: list[GeneratedQuizQuestion]


class QuizAnswerItem(BaseModel):
    question_id: str
    selected_index: int = Field(ge=-1, le=3)


class QuizSubmitRequest(BaseModel):
    answers: list[QuizAnswerItem]


class RevisionReviewRequest(BaseModel):
    flashcard_id: str
    rating: Literal["again", "hard", "good", "easy"]
