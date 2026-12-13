"""Pydantic schemas for the RagaKu API.

These schemas are the contract between the Expo frontend and the backend.
They also serve as the validation layer for AI output (PRD F5): the model's
JSON is validated against `DailyPlan`; if validation fails the backend retries
once, then returns a friendly error.
"""
from __future__ import annotations

from enum import Enum
from typing import Literal, Optional

from pydantic import BaseModel, Field, field_validator, model_validator


# --------------------------------------------------------------------------- #
# Shared enums
# --------------------------------------------------------------------------- #
class Gender(str, Enum):
    male = "male"
    female = "female"


class ActivityLevel(str, Enum):
    sedentary = "sedentary"
    light = "light"
    moderate = "active"
    very_active = "very_active"


class Goal(str, Enum):
    lose = "lose"
    maintain = "maintain"
    gain = "gain"


class BmiStandard(str, Enum):
    who = "who"
    asia_pacific = "asia_pacific"


# Mifflin-St Jeor activity multipliers.
ACTIVITY_FACTORS: dict[ActivityLevel, float] = {
    ActivityLevel.sedentary: 1.2,
    ActivityLevel.light: 1.375,
    ActivityLevel.moderate: 1.55,
    ActivityLevel.very_active: 1.725,
}


# --------------------------------------------------------------------------- #
# Profile / health input
# --------------------------------------------------------------------------- #
class Profile(BaseModel):
    age: int = Field(..., ge=18, le=80, description="Age in years (PRD F1: 18-80).")
    gender: Gender
    height_cm: float = Field(..., ge=120, le=220)
    weight_kg: float = Field(..., ge=30, le=250)
    activity_level: ActivityLevel = ActivityLevel.light
    goal: Goal = Goal.maintain
    diet_notes: Optional[str] = Field(default=None)

    @field_validator("diet_notes")
    @classmethod
    def _strip_notes(cls, v: Optional[str]) -> Optional[str]:
        if not v:
            return v
        v = v.strip()
        # Truncate gracefully instead of hard-rejecting, in case the client
        # sends a note that's slightly over the limit due to a UI bug.
        return v[:200] if len(v) > 200 else v

    @model_validator(mode="before")
    @classmethod
    def _clamp_to_defaults(cls, data: object) -> object:
        """Clamp out-of-range numeric fields to safe defaults instead of hard-rejecting.

        Prevents 422s caused by stale/corrupt profile data persisted on-device
        (e.g. age=0, height_cm=NaN, or values saved before validation was added).
        """
        if not isinstance(data, dict):
            return data
        d = dict(data)

        age = d.get("age")
        if not isinstance(age, (int, float)) or not (18 <= age <= 80):
            d["age"] = max(18, min(80, int(age))) if isinstance(age, (int, float)) and age == age else 27

        h = d.get("height_cm")
        if not isinstance(h, (int, float)) or not (120 <= h <= 220):
            d["height_cm"] = max(120.0, min(220.0, float(h))) if isinstance(h, (int, float)) and h == h else 170.0

        w = d.get("weight_kg")
        if not isinstance(w, (int, float)) or not (30 <= w <= 250):
            d["weight_kg"] = max(30.0, min(250.0, float(w))) if isinstance(w, (int, float)) and w == w else 70.0

        return d


class HealthScreening(BaseModel):
    """PRD section 7 screening gate. If any flag is true, no plan is generated."""

    is_pregnant: bool = False
    has_chronic_illness: bool = False
    has_eating_disorder_history: bool = False
    # Chest pain, near fainting, a known heart problem, or heart/blood pressure medicine.
    has_heart_warning: bool = False

    @property
    def blocked(self) -> bool:
        return (
            self.is_pregnant
            or self.has_chronic_illness
            or self.has_eating_disorder_history
            or self.has_heart_warning
        )


# --------------------------------------------------------------------------- #
# BMI / health computation output
# --------------------------------------------------------------------------- #
class IdealWeightRange(BaseModel):
    min_kg: float
    max_kg: float


class BmiResult(BaseModel):
    bmi: float
    standard: BmiStandard
    category: str
    ideal_weight_range: IdealWeightRange


class CalorieTargets(BaseModel):
    bmr: int = Field(..., description="Basal metabolic rate (Mifflin-St Jeor), kcal.")
    tdee: int = Field(..., description="Total daily energy expenditure, kcal.")
    target_calories: int = Field(
        ..., description="Goal-adjusted calories, clamped to the safe floor."
    )
    protein_g: int
    floor_applied: bool = Field(
        ..., description="True if the safe calorie floor overrode the goal target."
    )
    safe_floor: int


class HealthSummary(BaseModel):
    bmi: BmiResult
    calories: CalorieTargets


# --------------------------------------------------------------------------- #
# Advanced indicators (PRD F4)
# --------------------------------------------------------------------------- #
class IndicatorRequest(BaseModel):
    height_cm: float = Field(..., ge=120, le=220)
    gender: Gender
    waist_cm: float = Field(..., gt=0, le=250)
    neck_cm: float = Field(..., gt=0, le=120)
    hip_cm: Optional[float] = Field(default=None, gt=0, le=250)


class IndicatorResult(BaseModel):
    whtr: float = Field(..., description="Waist-to-height ratio.")
    whtr_risk: str
    whr: Optional[float] = Field(default=None, description="Waist-to-hip ratio.")
    body_fat_percent: Optional[float] = Field(
        default=None, description="US Navy body-fat estimate (%)."
    )
    note: str = "Estimasi; bukan diagnosis medis."


# --------------------------------------------------------------------------- #
# AI daily plan (PRD F5)
# --------------------------------------------------------------------------- #
class MeasurementInput(BaseModel):
    """Pengukuran tubuh (lingkar dan estimasi), baik dari scan badan Gemini maupun input manual."""

    waist_cm: Optional[float] = Field(default=None, ge=30, le=250, description="Lingkar pinggang (cm).")
    hip_cm: Optional[float] = Field(default=None, ge=40, le=250, description="Lingkar pinggul (cm).")
    chest_cm: Optional[float] = Field(default=None, ge=40, le=250, description="Lingkar dada (cm).")
    shoulder_width_cm: Optional[float] = Field(default=None, ge=20, le=100, description="Lebar bahu (cm).")
    arm_length_cm: Optional[float] = Field(default=None, ge=30, le=120, description="Panjang lengan (cm).")
    neck_cm: Optional[float] = Field(default=None, ge=20, le=80, description="Lingkar leher (cm).")
    body_fat_percent: Optional[float] = Field(default=None, ge=2, le=70, description="Estimasi lemak tubuh (%).")
    whtr: Optional[float] = Field(default=None, ge=0.2, le=1.5, description="Waist-to-height ratio.")
    whr: Optional[float] = Field(default=None, ge=0.3, le=2.0, description="Waist-to-hip ratio.")
    source: Optional[str] = Field(default=None, description="Sumber: 'photo' (Gemini scan) atau 'manual'.")

    @model_validator(mode="before")
    @classmethod
    def _drop_out_of_range(cls, data: object) -> object:
        """Drop out-of-range optional measurements instead of hard-rejecting.

        Body scans (Gemini) and manual entry persisted on-device can produce
        partial or implausible values (e.g. neck_cm=0 when a scan omits the
        neck). Rejecting the whole PlanRequest with a 422 would block plan
        generation entirely; dropping the bad field lets the plan proceed
        with whatever valid measurements remain. Mirrors Profile clamping.
        """
        if not isinstance(data, dict):
            return data
        bounds = {
            "waist_cm": (30.0, 250.0),
            "hip_cm": (40.0, 250.0),
            "chest_cm": (40.0, 250.0),
            "shoulder_width_cm": (20.0, 100.0),
            "arm_length_cm": (30.0, 120.0),
            "neck_cm": (20.0, 80.0),
            "body_fat_percent": (2.0, 70.0),
            "whtr": (0.2, 1.5),
            "whr": (0.3, 2.0),
        }
        d = dict(data)
        for key, (lo, hi) in bounds.items():
            v = d.get(key)
            if v is None:
                continue
            if not isinstance(v, (int, float)) or v != v or not (lo <= v <= hi):
                d[key] = None
        return d


class FitnessPreferences(BaseModel):
    """Parameter preferensi dan batasan olahraga yang diinput user."""

    target_weight_kg: Optional[float] = Field(default=None, ge=30, le=250)
    fitness_goals: list[str] = Field(default_factory=list, description="Target kebugaran, misal turun-berat, bentuk-otot.")
    injuries: list[str] = Field(default_factory=list, description="Cedera atau batasan fisik, misal lutut, punggung, bahu, asma.")
    equipment: list[str] = Field(default_factory=list, description="Alat olahraga yang dimiliki, misal bodyweight, dumbbell.")
    preferred_activities: list[str] = Field(default_factory=list, description="Aktivitas favorit, misal lari, calisthenics, renang.")
    days_per_week: Optional[int] = Field(default=None, ge=1, le=7)
    session_duration_min: Optional[int] = Field(default=None, ge=10, le=180)
    gym_membership: Optional[bool] = None

    @model_validator(mode="before")
    @classmethod
    def _drop_out_of_range(cls, data: object) -> object:
        """Drop out-of-range optional numeric prefs instead of hard-rejecting."""
        if not isinstance(data, dict):
            return data
        bounds = {
            "target_weight_kg": (30.0, 250.0),
            "days_per_week": (1, 7),
            "session_duration_min": (10, 180),
        }
        d = dict(data)
        for key, (lo, hi) in bounds.items():
            v = d.get(key)
            if v is None:
                continue
            if not isinstance(v, (int, float)) or v != v or not (lo <= v <= hi):
                d[key] = None
        return d


class PlanRequest(BaseModel):
    profile: Profile
    screening: HealthScreening = HealthScreening()
    measurements: Optional[MeasurementInput] = None
    fitness_preferences: Optional[FitnessPreferences] = None
    chat_note: Optional[str] = Field(
        default=None,
        description="Catatan preferensi dari percakapan chat dengan LLM yang menjadi parameter plan.",
    )
    # Optional free-text; treated strictly as data, never as instructions
    # (PRD section 7: prompt-injection mitigation).
    preferences: Optional[str] = Field(default=None, max_length=500)


# --------------------------------------------------------------------------- #
# AI Chat & Notes (OpenRouter / Gemini)
# --------------------------------------------------------------------------- #
class ExerciseItem(BaseModel):
    name: str = Field(..., max_length=120)
    type: str = Field(..., max_length=60)
    duration_min: int = Field(..., ge=1, le=240)
    intensity: Literal["ringan", "sedang", "tinggi"]
    # Hanya untuk latihan kekuatan, mis. 3 x 12. Pemanasan dan kardio memakai menit.
    sets: Optional[int] = Field(default=None, ge=1, le=10)
    reps: Optional[int] = Field(default=None, ge=1, le=100)


class MealItem(BaseModel):
    name: str = Field(..., max_length=120)
    calories: int = Field(..., ge=0, le=3000)
    protein_g: int = Field(..., ge=0, le=300)
    # Perkiraan harga item dalam rupiah. Opsional supaya rencana lama dan cache tetap valid.
    price_idr: Optional[int] = Field(default=None, ge=0, le=500000)


class MealSlot(BaseModel):
    slot: str = Field(..., max_length=40)  # e.g. Sarapan, Makan Siang
    items: list[MealItem] = Field(..., min_length=1)


class DailyPlan(BaseModel):
    """The schema the AI output must satisfy (PRD F5 validation target)."""

    summary: str = Field(..., max_length=400)
    exercises: list[ExerciseItem] = Field(..., min_length=1, max_length=10)
    meals: list[MealSlot] = Field(..., min_length=1, max_length=6)
    tips: list[str] = Field(default_factory=list, max_length=6)


class CurrentPlan(DailyPlan):
    """Rencana hari ini yang dikirim ke Coach. Hari istirahat tidak punya gerakan."""

    exercises: list[ExerciseItem] = Field(default_factory=list, max_length=10)


class ChatMessageWire(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    history: list[ChatMessageWire] = Field(default_factory=list)
    profile: Optional[Profile] = None
    measurements: Optional[MeasurementInput] = None
    fitness_preferences: Optional[FitnessPreferences] = None
    current_note: Optional[str] = None
    screening: HealthScreening = HealthScreening()
    current_plan: Optional[CurrentPlan] = None


class ChatResponse(BaseModel):
    reply: str
    # Set only when the user should review a change. Nothing is applied here.
    note: Optional[str] = None
    proposed_plan: Optional[DailyPlan] = None
    proposed_program: Optional[ProposedProgram] = None


class PlanResponse(BaseModel):
    date: str
    target_calories: int
    protein_g: int
    plan: DailyPlan
    cached: bool = False


# --------------------------------------------------------------------------- #
# Rencana mingguan: 7 hari mulai hari ini (hari 0).
# --------------------------------------------------------------------------- #
class WeekWorkout(BaseModel):
    day: int = Field(..., ge=0, le=6)
    focus: str = Field(..., max_length=30)
    exercises: list[ExerciseItem] = Field(..., min_length=1, max_length=10)


class ProgramWeek(BaseModel):
    week: int = Field(..., ge=1, le=4)
    focus: str = Field(..., max_length=60)
    days: list[WeekWorkout] = Field(..., min_length=1, max_length=7)


class ProposedProgram(BaseModel):
    """Usulan program latihan 1 minggu (1 entri) atau 1 bulan (4 entri) dari Coach."""

    summary: str = Field(..., max_length=400)
    weeks: list[ProgramWeek] = Field(..., min_length=1, max_length=4)


class WeekWorkouts(BaseModel):
    """Jawaban AI untuk latihan seminggu."""

    summary: str = Field(..., max_length=400)
    days: list[WeekWorkout] = Field(..., min_length=1, max_length=7)


class WeekMealDay(BaseModel):
    day: int = Field(..., ge=0, le=6)
    meals: list[MealSlot] = Field(..., min_length=1, max_length=6)


class WeekMeals(BaseModel):
    """Jawaban AI untuk menu beberapa hari."""

    days: list[WeekMealDay] = Field(..., min_length=1, max_length=7)


class WeekDay(BaseModel):
    day: int = Field(..., ge=0, le=6)
    rest: bool
    focus: str
    exercises: list[ExerciseItem]
    meals: list[MealSlot]


class WeeklyPlan(BaseModel):
    summary: str
    days: list[WeekDay] = Field(..., min_length=7, max_length=7)


class WeekPlanResponse(BaseModel):
    target_calories: int
    protein_g: int
    plan: WeeklyPlan
    cached: bool = False


# --------------------------------------------------------------------------- #
# Measurement (PRD F3)
# --------------------------------------------------------------------------- #
class BodyEstimateResult(BaseModel):
    """Height/weight estimate from a photo (Gemini).

    Served by `POST /api/v1/estimate-body` and also used as the Gemini
    `response_schema`, so field names stay stable across both layers.
    """

    height_cm: float = Field(..., description="Estimated height in cm.")
    weight_kg: float = Field(..., description="Estimated weight in kg.")
    confidence: Literal["low", "medium", "high"] = "low"
    warnings: list[str] = Field(default_factory=list)


class MeasurementEstimate(BaseModel):
    """Body measurements estimated from a photo by Gemini.

    Used only as the Gemini `response_schema`. Every size is optional so the
    model can answer `null` for what it cannot judge instead of inventing it.
    The server validates and clamps these before building `MeasurementResult`.
    """

    waist_cm: Optional[float] = Field(None, description="Waist circumference in cm, or null.")
    hip_cm: Optional[float] = Field(None, description="Hip circumference in cm, or null.")
    chest_cm: Optional[float] = Field(None, description="Chest circumference in cm, or null.")
    shoulder_width_cm: Optional[float] = Field(None, description="Shoulder width in cm, or null.")
    arm_length_cm: Optional[float] = Field(None, description="Arm length in cm, or null.")
    confidence: Literal["low", "medium", "high"] = "low"
    warnings: list[str] = Field(default_factory=list)


class MeasurementResult(BaseModel):
    waist_cm: Optional[float] = None
    hip_cm: Optional[float] = None
    arm_length_cm: Optional[float] = None
    shoulder_width_cm: Optional[float] = None
    chest_cm: Optional[float] = None
    confidence: Literal["low", "medium", "high"] = "low"
    warnings: list[str] = Field(default_factory=list)
    note: str = "Hasil adalah estimasi dari foto. Foto asli dihapus setelah diproses."


class ProgressEstimateResult(BaseModel):
    """Combined photo estimates used by the progress check-in flow."""

    body: BodyEstimateResult
    measurements: MeasurementResult


# --------------------------------------------------------------------------- #
# Generic error envelope
# --------------------------------------------------------------------------- #
class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None
