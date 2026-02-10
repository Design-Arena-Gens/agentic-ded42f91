"use client";

import { useEffect, useMemo, useState } from "react";

type DayKey =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

type WorkoutSession = {
  id: string;
  name: string;
  focus: string;
  duration: number;
  equipment: string[];
  intensity: "Low" | "Moderate" | "High";
};

type WeekPlan = Record<DayKey, WorkoutSession[]>;

type PlannerTab = "schedule" | "library" | "insights";

const defaultWorkouts: WorkoutSession[] = [
  {
    id: "push-strength",
    name: "Push Strength",
    focus: "Upper Body · Push",
    duration: 45,
    equipment: ["Dumbbells", "Bench"],
    intensity: "High"
  },
  {
    id: "pull-power",
    name: "Pull Power",
    focus: "Upper Body · Pull",
    duration: 40,
    equipment: ["Pull-up Bar", "Dumbbells"],
    intensity: "High"
  },
  {
    id: "lower-body-foundation",
    name: "Lower Body Foundation",
    focus: "Legs · Glutes · Core",
    duration: 50,
    equipment: ["Barbell", "Bands"],
    intensity: "High"
  },
  {
    id: "tempo-run",
    name: "Tempo Run",
    focus: "Cardio · Tempo",
    duration: 35,
    equipment: ["Running Shoes"],
    intensity: "Moderate"
  },
  {
    id: "zone2-ride",
    name: "Zone 2 Ride",
    focus: "Cycling · Endurance",
    duration: 45,
    equipment: ["Bike Trainer"],
    intensity: "Moderate"
  },
  {
    id: "mobility-reset",
    name: "Mobility Reset",
    focus: "Mobility · Recovery",
    duration: 25,
    equipment: ["Mat"],
    intensity: "Low"
  },
  {
    id: "core-stability",
    name: "Core Stability",
    focus: "Core · Balance",
    duration: 20,
    equipment: ["Mat", "Stability Ball"],
    intensity: "Moderate"
  },
  {
    id: "hiit-ladder",
    name: "HIIT Ladder",
    focus: "Cardio · HIIT",
    duration: 30,
    equipment: ["Bodyweight"],
    intensity: "High"
  },
  {
    id: "active-recovery-walk",
    name: "Active Recovery Walk",
    focus: "Recovery · Mobility",
    duration: 30,
    equipment: ["Walking Shoes"],
    intensity: "Low"
  }
];

const dayLabels: Record<DayKey, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday"
};

const storageKey = "workout-week-plan";

function createEmptyWeek(): WeekPlan {
  return {
    monday: [],
    tuesday: [],
    wednesday: [],
    thursday: [],
    friday: [],
    saturday: [],
    sunday: []
  };
}

export default function Page() {
  const [tab, setTab] = useState<PlannerTab>("schedule");
  const [activeDay, setActiveDay] = useState<DayKey>("monday");
  const [weekOffset, setWeekOffset] = useState(0);
  const [plan, setPlan] = useState<WeekPlan>(createEmptyWeek);
  const [suggestions, setSuggestions] = useState<WorkoutSession[]>(defaultWorkouts);
  const [savedState, setSavedState] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as WeekPlan;
        setPlan({ ...createEmptyWeek(), ...parsed });
      }
    } catch {
      // ignore parse issues
    }
  }, []);

  useEffect(() => {
    if (savedState) {
      const timer = setTimeout(() => setSavedState(false), 2200);
      return () => clearTimeout(timer);
    }
  }, [savedState]);

  const weeklySummary = useMemo(() => {
    const sessions = Object.values(plan).flat();
    const totalDuration = sessions.reduce((sum, session) => sum + session.duration, 0);
    const strengthCount = sessions.filter((session) => session.focus.toLowerCase().includes("strength")).length;
    const cardioCount = sessions.filter((session) => session.focus.toLowerCase().includes("cardio")).length;
    const mobilityCount = sessions.filter((session) => session.focus.toLowerCase().includes("mobility")).length;

    return {
      sessions: sessions.length,
      totalDuration,
      breakdown: {
        strength: strengthCount,
        cardio: cardioCount,
        mobility: mobilityCount
      }
    };
  }, [plan]);

  const activeDaySessions = plan[activeDay];

  function addSession(day: DayKey, workout: WorkoutSession) {
    setPlan((current) => {
      const next = { ...current, [day]: [...current[day], workout] };
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
    setTab("schedule");
    setActiveDay(day);
  }

  function removeSession(day: DayKey, index: number) {
    setPlan((current) => {
      const nextSessions = current[day].filter((_, i) => i !== index);
      const next = { ...current, [day]: nextSessions };
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  }

  function saveWeek() {
    window.localStorage.setItem(storageKey, JSON.stringify(plan));
    setSavedState(true);
  }

  const weekLabel = useMemo(() => {
    const today = new Date();
    const target = new Date(today);
    target.setDate(today.getDate() + weekOffset * 7);
    const startOfWeek = new Date(target);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const formatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
    return `${formatter.format(startOfWeek)} – ${formatter.format(endOfWeek)}`;
  }, [weekOffset]);

  return (
    <main className="app-shell">
      <header className="header">
        <div className="header-title">
          <h1>Flow</h1>
          <span className="tag">Season 3</span>
        </div>
        <p className="header-subtitle">Design weekly training that adapts with you. Keep balance across strength, cardio and recovery.</p>
      </header>

      <section className="week-selector">
        <button className="week-button" onClick={() => setWeekOffset((value) => value - 1)}>
          ◀
        </button>
        <span className="week-label">{weekLabel}</span>
        <button className="week-button" onClick={() => setWeekOffset((value) => value + 1)}>
          ▶
        </button>
      </section>

      <nav className="planner-tabs">
        <button className={`planner-tab ${tab === "schedule" ? "active" : ""}`} onClick={() => setTab("schedule")}>
          Weekly Plan
        </button>
        <button className={`planner-tab ${tab === "library" ? "active" : ""}`} onClick={() => setTab("library")}>
          Workout Library
        </button>
        <button className={`planner-tab ${tab === "insights" ? "active" : ""}`} onClick={() => setTab("insights")}>
          Insights
        </button>
      </nav>

      {tab === "schedule" && (
        <section className="planner">
          {(Object.keys(dayLabels) as DayKey[]).map((day) => (
            <article key={day} className={`day-card ${activeDay === day ? "active" : ""}`} onClick={() => setActiveDay(day)}>
              <div className="day-header">
                <span className="day-name">{dayLabels[day]}</span>
                <span className="tag">{plan[day].length ? `${plan[day].length} session${plan[day].length > 1 ? "s" : ""}` : "Open"}</span>
              </div>
              <div className="session-list">
                {plan[day].length === 0 ? (
                  <span className="empty-day">No workouts yet · Tap to add</span>
                ) : (
                  plan[day].map((session, index) => (
                    <div key={`${session.id}-${index}`} className="session-pill">
                      <div className="details">
                        <span>{session.name}</span>
                        <span>
                          {session.focus} · {session.duration} min
                        </span>
                      </div>
                      <button onClick={(event) => (event.stopPropagation(), removeSession(day, index))}>Remove</button>
                    </div>
                  ))
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === "library" && (
        <section className="library-section">
          <div>
            <h2 className="section-title">Recommended Sessions</h2>
            <p className="header-subtitle">Tap add to slot workouts into the currently selected day.</p>
          </div>
          <div className="workout-grid">
            {suggestions.map((workout) => (
              <article key={workout.id} className="workout-card">
                <strong>{workout.name}</strong>
                <span>{workout.focus}</span>
                <span>{workout.duration} min · {workout.intensity} intensity</span>
                <span>Kit: {workout.equipment.join(", ")}</span>
                <button onClick={() => addSession(activeDay, workout)}>Add to {dayLabels[activeDay]}</button>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "insights" && (
        <section className="library-section">
          <div>
            <h2 className="section-title">Weekly Load</h2>
            <p className="header-subtitle">Stay balanced with at least 2 strength, 2 cardio and 1 mobility session.</p>
          </div>
          <div className="workout-grid">
            <article className="workout-card">
              <strong>Total Sessions</strong>
              <span>{weeklySummary.sessions} planned</span>
              <span>{weeklySummary.totalDuration} minutes scheduled</span>
            </article>
            <article className="workout-card">
              <strong>Modalities</strong>
              <span>Strength · {weeklySummary.breakdown.strength}</span>
              <span>Cardio · {weeklySummary.breakdown.cardio}</span>
              <span>Mobility · {weeklySummary.breakdown.mobility}</span>
            </article>
            <article className="workout-card">
              <strong>Focus Suggestions</strong>
              <span>Chase balance by ensuring each modality hits its target. If mobility is low, add recovery work.</span>
              <span>Need more cardio? Drop in HIIT or tempo sessions from the library.</span>
            </article>
          </div>
        </section>
      )}

      <aside className="save-banner">
        <strong>Lock in your week</strong>
        <span>{savedState ? "Plan saved · keep crushing it." : "Save to keep this week across devices."}</span>
        <button onClick={saveWeek}>{savedState ? "Saved" : "Save Week"}</button>
      </aside>
    </main>
  );
}
