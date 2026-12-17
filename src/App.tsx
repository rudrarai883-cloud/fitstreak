import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  Activity as ActivityIcon,
  ArrowUpRight,
  BarChart3,
  Bike,
  CalendarDays,
  Check,
  Clock3,
  Download,
  Flame,
  Footprints,
  Heart,
  House,
  Lightbulb,
  Moon,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Timer,
  Trash2,
  Trophy,
  Waves,
  X,
  Zap,
} from "lucide-react";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Activity, ActivityInput, ActivityType, Page, Preferences } from "./types";
import { ACTIVITY_TYPES, DEFAULT_PREFERENCES } from "./types";
import {
  getAlerts,
  getCategoryTotals,
  getCoachTip,
  getCurrentStreak,
  getLongestStreak,
  getWeeklyActivities,
  getWeeklyStats,
} from "./utils/calculations";
import { formatDate, localDateKey } from "./utils/dateUtils";
import { clearFitStreakStorage, createId, loadActivities, loadPreferences, saveActivities, savePreferences } from "./utils/storage";
import { validateActivity, type ActivityErrors } from "./utils/validation";

const NAV_ITEMS: { label: Page; icon: typeof House }[] = [
  { label: "Dashboard", icon: House },
  { label: "Add Activity", icon: Plus },
  { label: "Activity History", icon: CalendarDays },
  { label: "Analytics", icon: BarChart3 },
  { label: "Goals", icon: Target },
  { label: "Achievements", icon: Trophy },
  { label: "Settings", icon: SettingsIcon },
];
const CHART_COLORS = ["#c4f06b", "#80d9b2", "#74b7f7", "#c5a5ff", "#ffae70", "#f7839e", "#8ce1e1", "#e7d06f", "#a9b5c5"];
const EMPTY_INPUT: ActivityInput = {
  date: localDateKey(new Date()),
  activityType: "",
  minutes: "",
  energyRating: "",
};

function App() {
  const [activities, setActivities] = useState<Activity[]>(() => loadActivities());
  const [preferences, setPreferences] = useState<Preferences>(() => loadPreferences());
  const [page, setPage] = useState<Page>("Dashboard");
  const [toast, setToast] = useState("");
  const [editing, setEditing] = useState<Activity | null>(null);

  useEffect(() => saveActivities(activities), [activities]);
  useEffect(() => savePreferences(preferences), [preferences]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function addActivity(input: ActivityInput, isDemo = false) {
    const now = new Date().toISOString();
    const activity: Activity = {
      id: createId(),
      date: input.date,
      activityType: input.activityType as ActivityType,
      minutes: Number(input.minutes),
      energyRating: Number(input.energyRating),
      createdAt: now,
      updatedAt: now,
      ...(isDemo ? { isDemo: true } : {}),
    };
    setActivities((current) => [activity, ...current]);
  }

  function updateActivity(input: ActivityInput) {
    if (!editing) return;
    setActivities((current) =>
      current.map((activity) =>
        activity.id === editing.id
          ? {
              ...activity,
              date: input.date,
              activityType: input.activityType as ActivityType,
              minutes: Number(input.minutes),
              energyRating: Number(input.energyRating),
              updatedAt: new Date().toISOString(),
            }
          : activity,
      ),
    );
    setEditing(null);
    setToast("Activity updated.");
  }

  function deleteActivity(activity: Activity) {
    if (!window.confirm(`Delete this ${activity.activityType.toLowerCase()} activity? This can't be undone.`)) return;
    setActivities((current) => current.filter((entry) => entry.id !== activity.id));
    setToast("Activity deleted.");
  }

  function changeGoal(goal: number) {
    setPreferences((current) => ({ ...current, weeklyGoal: goal }));
  }

  return (
    <div className={`app-shell theme-${preferences.theme}`}>
      <aside className="sidebar">
        <Brand />
        <div className="sidebar-label">YOUR SPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-link ${page === label ? "active" : ""}`} onClick={() => setPage(label)}>
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {label === "Add Activity" && <span className="nav-plus">+</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="side-quote">
            <div className="quote-icon"><Sparkles size={16} /></div>
            <p>Small steps.<br />Big energy.</p>
            <span>YOUR DAILY REMINDER</span>
          </div>
          <div className="sidebar-version">FITSTREAK <span>v1.0</span></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand"><Brand compact /></div>
          <div className="breadcrumbs"><span>FitStreak</span><span className="crumb-slash">/</span><b>{page}</b></div>
          <div className="topbar-actions">
            <span className="today-label"><span className="status-dot" /> YOUR PERSONAL MOVEMENT SPACE</span>
            <button className="icon-button theme-toggle" aria-label={`Switch to ${preferences.theme === "dark" ? "light" : "dark"} mode`} onClick={() => setPreferences((current) => ({ ...current, theme: current.theme === "dark" ? "light" : "dark" }))}>
              {preferences.theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <div className="avatar">F</div>
          </div>
        </header>

        <div className="page-content">
          {page === "Dashboard" && <Dashboard activities={activities} goal={preferences.weeklyGoal} onNavigate={setPage} onEdit={setEditing} onDelete={deleteActivity} onAddTimer={addActivity} />}
          {page === "Add Activity" && <AddActivityPage onSave={(input) => { addActivity(input); setToast("Activity saved. Nice work!"); setPage("Dashboard"); }} />}
          {page === "Activity History" && <HistoryPage activities={activities} onEdit={setEditing} onDelete={deleteActivity} />}
          {page === "Analytics" && <AnalyticsPage activities={activities} goal={preferences.weeklyGoal} />}
          {page === "Goals" && <GoalsPage activities={activities} goal={preferences.weeklyGoal} onGoalChange={changeGoal} />}
          {page === "Achievements" && <AchievementsPage activities={activities} goal={preferences.weeklyGoal} />}
          {page === "Settings" && <SettingsPage activities={activities} preferences={preferences} onGoalChange={changeGoal} onThemeChange={(theme) => setPreferences((current) => ({ ...current, theme }))} onAddSamples={() => { if (window.confirm("Add clearly labeled fictional demonstration activities alongside your saved records?")) { setActivities((current) => [...createDemoActivities(), ...current]); setToast("Demonstration activities added."); } }} onRemoveSamples={() => { const count = activities.filter((activity) => activity.isDemo).length; setActivities((current) => current.filter((activity) => !activity.isDemo)); setToast(count ? "Demonstration activities removed." : "There are no demonstration activities to remove."); }} onReset={() => { if (window.confirm("Reset all FitStreak activities and preferences? This cannot be undone.")) { clearFitStreakStorage(); setActivities([]); setPreferences(DEFAULT_PREFERENCES); setToast("All FitStreak data has been reset."); } }} />}
        </div>
      </main>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {NAV_ITEMS.map(({ label, icon: Icon }) => (
          <button key={label} className={page === label ? "active" : ""} onClick={() => setPage(label)} aria-label={label}>
            <Icon size={19} /><span>{label === "Activity History" ? "History" : label === "Add Activity" ? "Add" : label}</span>
          </button>
        ))}
      </nav>

      {editing && <Modal title="Edit activity" onClose={() => setEditing(null)}><ActivityForm initial={editing} submitLabel="Save changes" onSave={updateActivity} /></Modal>}
      {toast && <div className="toast" role="status"><span className="toast-check"><Check size={15} /></span>{toast}</div>}
    </div>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "compact" : ""}`}>
      <div className="brand-mark"><ActivityIcon size={20} strokeWidth={2.5} /></div>
      {!compact && <div className="brand-text"><strong>fit<span>streak</span></strong><small>MOVE WITH PURPOSE</small></div>}
      {compact && <strong>fit<span>streak</span></strong>}
    </div>
  );
}

function PageTitle({ eyebrow, title, description, action }: { eyebrow: string; title: ReactNode; description: string; action?: ReactNode }) {
  return (
    <div className="page-heading">
      <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  );
}

function Dashboard({ activities, goal, onNavigate, onEdit, onDelete, onAddTimer }: {
  activities: Activity[];
  goal: number;
  onNavigate: (page: Page) => void;
  onEdit: (activity: Activity) => void;
  onDelete: (activity: Activity) => void;
  onAddTimer: (input: ActivityInput) => void;
}) {
  const stats = getWeeklyStats(activities);
  const weeklyActivities = getWeeklyActivities(activities);
  const alerts = getAlerts(activities, goal);
  const categories = getCategoryTotals(weeklyActivities);
  const progress = Math.min(100, Math.round((stats.minutes / goal) * 100));
  const recent = [...activities].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
  const streak = getCurrentStreak(activities);
  return (
    <>
      <PageTitle eyebrow="YOUR MOVEMENT, AT A GLANCE" title={<>Good things happen<br className="desktop-break" /> when you <span className="accent">keep moving.</span></>} description="A little movement today goes a long way. Here's how you're doing." action={<button className="button button-primary" onClick={() => onNavigate("Add Activity")}><Plus size={17} /> Log activity</button>} />
      {alerts.length > 0 && <div className="alert-stack">{alerts.map((message, index) => {
        const isUrgent = message.startsWith("No activity");
        const isGoal = message.startsWith("Congratulations");
        return <div key={message} className={`alert-banner ${isUrgent ? "alert-warm" : isGoal ? "alert-success" : "alert-calm"}`}><span className="alert-icon">{isUrgent ? <Zap size={17} /> : isGoal ? <Trophy size={17} /> : <Sparkles size={17} />}</span><span>{message}</span><span className="alert-tag">{isUrgent ? "A GENTLE NUDGE" : isGoal ? "GOAL REACHED" : index === 1 && stats.minutes < goal ? "WEEKLY GOAL" : "NICE WORK"}</span></div>;
      })}</div>}

      <section className="stat-grid" aria-label="Weekly activity summary">
        <MetricCard label="ACTIVE MINUTES" value={stats.minutes} suffix="min" icon={Clock3} tone="lime" note="LAST 7 DAYS" />
        <MetricCard label="ACTIVE DAYS" value={`${stats.activeDays}`} suffix="/ 7" icon={CalendarDays} tone="blue" note="DAYS IN MOTION" />
        <MetricCard label="WEEKLY GOAL" value={`${progress}%`} icon={Target} tone="purple" note={`${Math.max(0, goal - stats.minutes)} MINUTES TO GO`} progress={progress} />
        <MetricCard label="YOUR STREAK" value={`${streak}`} suffix={streak === 1 ? "day" : "days"} icon={Flame} tone="orange" note={`${activities.length} TOTAL ACTIVITIES`} />
      </section>

      <section className="dashboard-grid">
        <div className="panel weekly-panel">
          <div className="panel-header"><div><div className="panel-kicker">YOUR WEEK</div><h2>Movement overview</h2></div><span className="panel-chip"><span className="chip-dot" /> Last 7 days</span></div>
          <div className="goal-progress-line"><div><b>{stats.minutes}</b> <span>of {goal} min goal</span></div><span>{progress}%</span></div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
          <div className="chart-wrap weekly-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.daily} margin={{ top: 16, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--chart-grid)" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} dy={9} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--line)", borderRadius: 12, color: "var(--text)" }} formatter={(value) => [`${value} min`, "Movement"]} />
                <Line type="monotone" dataKey="minutes" stroke="#c4f06b" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: "var(--panel)", stroke: "#c4f06b" }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-caption"><span><span className="legend-dot" /> Active minutes</span><span>Average <b>{stats.averageMinutesPerActiveDay} min</b> per active day</span></div>
        </div>

        <div className="panel category-panel">
          <div className="panel-header"><div><div className="panel-kicker">WHERE YOU MOVE</div><h2>Activity mix</h2></div><button className="text-button" onClick={() => onNavigate("Analytics")}>Details <ArrowUpRight size={14} /></button></div>
          {categories.length ? <><div className="chart-wrap donut-chart">
            <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categories} dataKey="minutes" nameKey="name" innerRadius={69} outerRadius={97} paddingAngle={4} stroke="none">{categories.map((entry, index) => <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}</Pie><Tooltip contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--line)", borderRadius: 12, color: "var(--text)" }} formatter={(value) => [`${value} min`, "Active time"]} /></PieChart></ResponsiveContainer>
            <div className="donut-center"><b>{stats.minutes}</b><span>MINUTES</span></div>
          </div><div className="category-legend">{categories.slice(0, 4).map((entry, index) => <div key={entry.name}><span style={{ background: CHART_COLORS[index % CHART_COLORS.length] }} />{entry.name}<b>{entry.minutes}m</b></div>)}</div></> : <EmptyChart onClick={() => onNavigate("Add Activity")} />}
        </div>
      </section>

      <section className="lower-grid">
        <div className="panel recent-panel">
          <div className="panel-header"><div><div className="panel-kicker">KEEP YOUR MOMENTUM</div><h2>Recent activity</h2></div><button className="text-button" onClick={() => onNavigate("Activity History")}>View all <ArrowUpRight size={14} /></button></div>
          {recent.length ? <div className="recent-list">{recent.map((activity) => <ActivityRow key={activity.id} activity={activity} onEdit={onEdit} onDelete={onDelete} />)}</div> : <EmptyRecent onAdd={() => onNavigate("Add Activity")} />}
        </div>
        <div className="panel coach-panel"><div className="coach-top"><div className="coach-spark"><Lightbulb size={18} /></div><span>YOUR FITSTREAK INSIGHT</span><MoreHorizontal size={19} /></div><p className="coach-message">“{getCoachTip(activities, goal)}”</p><div className="coach-footer"><div className="coach-orb"><Heart size={16} /></div><span>Built from your activity data, just for you.</span></div></div>
      </section>

      <TimerCard onSave={onAddTimer} />
    </>
  );
}

function MetricCard({ label, value, suffix, icon: Icon, tone, note, progress }: { label: string; value: string | number; suffix?: string; icon: typeof Clock3; tone: string; note: string; progress?: number }) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}><Icon size={17} /></span></div><div className="metric-value">{value}<small>{suffix}</small></div>{progress !== undefined ? <div className="metric-progress"><span style={{ width: `${progress}%` }} /></div> : <div className="metric-note"><i className={`tiny-dot ${tone}`} />{note}</div>}</div>;
}

function EmptyChart({ onClick }: { onClick: () => void }) {
  return <div className="empty-chart"><div className="empty-icon"><ActivityIcon size={22} /></div><b>Your movement mix will show up here</b><span>Log an activity to see your breakdown.</span><button className="button button-secondary small" onClick={onClick}><Plus size={15} /> Log an activity</button></div>;
}

function EmptyRecent({ onAdd }: { onAdd: () => void }) {
  return <div className="empty-recent"><span className="empty-icon"><Footprints size={22} /></span><div><b>A fresh start is a good start.</b><p>Your activities will show up here once you log one.</p></div><button className="button button-secondary small" onClick={onAdd}><Plus size={15} /> Add your first</button></div>;
}

function ActivityRow({ activity, onEdit, onDelete }: { activity: Activity; onEdit: (activity: Activity) => void; onDelete: (activity: Activity) => void }) {
  const icon = activity.activityType === "Cycling" ? Bike : activity.activityType === "Swimming" ? Waves : activity.activityType === "Running" || activity.activityType === "Walking" ? Footprints : ActivityIcon;
  const Icon = icon;
  return <div className="activity-row"><div className={`activity-type-icon type-${activity.activityType.toLowerCase()}`}><Icon size={17} /></div><div className="activity-row-main"><b>{activity.activityType}{activity.isDemo && <span className="demo-tag">DEMO</span>}</b><span>{formatDate(activity.date)} · Energy {activity.energyRating}/5</span></div><div className="activity-row-minutes"><b>{activity.minutes}</b><span>min</span></div><div className="activity-row-actions"><button title="Edit activity" aria-label={`Edit ${activity.activityType}`} onClick={() => onEdit(activity)}><Pencil size={15} /></button><button title="Delete activity" aria-label={`Delete ${activity.activityType}`} onClick={() => onDelete(activity)}><Trash2 size={15} /></button></div></div>;
}

function AddActivityPage({ onSave }: { onSave: (input: ActivityInput) => void }) {
  return <><PageTitle eyebrow="MAKE IT COUNT" title={<>Log a little <span className="accent">movement.</span></>} description="Every bit of activity is worth celebrating. Add it here." /><div className="form-page-layout"><div className="panel form-panel"><div className="form-heading"><div className="form-heading-icon"><ActivityIcon size={20} /></div><div><b>Activity details</b><span>Fields marked with * are required</span></div></div><ActivityForm initial={null} submitLabel="Save activity" onSave={onSave} /></div><div className="side-note"><div className="side-note-icon"><Sparkles size={19} /></div><div className="panel-kicker">A LITTLE REMINDER</div><h3>Progress is built<br />one moment at a time.</h3><p>Walking to class, a stretch break, dancing in your room — it all counts.</p><div className="note-bottom"><span>YOUR PACE. YOUR PROGRESS.</span><ActivityIcon size={18} /></div></div></div></>;
}

function ActivityForm({ initial, submitLabel, onSave }: { initial: Activity | null; submitLabel: string; onSave: (input: ActivityInput) => void }) {
  const [input, setInput] = useState<ActivityInput>(initial ? { date: initial.date, activityType: initial.activityType, minutes: initial.minutes, energyRating: initial.energyRating } : EMPTY_INPUT);
  const [errors, setErrors] = useState<ActivityErrors>({});
  function change(field: keyof ActivityInput, value: string) {
    setInput((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validateActivity(input);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onSave(input);
    if (!initial) setInput({ ...EMPTY_INPUT, date: localDateKey(new Date()) });
  }
  return <form className="activity-form" onSubmit={submit} noValidate>
    <label className="field"><span>Activity type <b>*</b></span><select value={input.activityType} onChange={(event) => change("activityType", event.target.value)} aria-invalid={Boolean(errors.activityType)}><option value="">Choose your movement</option>{ACTIVITY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}</select>{errors.activityType && <small className="field-error">{errors.activityType}</small>}</label>
    <div className="field-row"><label className="field"><span>Activity date <b>*</b></span><input type="date" value={input.date} max={localDateKey(new Date())} onChange={(event) => change("date", event.target.value)} aria-invalid={Boolean(errors.date)} />{errors.date && <small className="field-error">{errors.date}</small>}</label><label className="field"><span>Active minutes <b>*</b></span><div className="input-suffix"><input type="number" min="1" step="1" inputMode="numeric" placeholder="e.g. 25" value={input.minutes} onChange={(event) => change("minutes", event.target.value)} aria-invalid={Boolean(errors.minutes)} /><span>min</span></div>{errors.minutes && <small className="field-error">{errors.minutes}</small>}</label></div>
    <fieldset className="energy-field"><legend>Energy after activity <b>*</b></legend><div className="energy-options">{[1, 2, 3, 4, 5].map((rating) => <button type="button" key={rating} className={Number(input.energyRating) === rating ? "selected" : ""} onClick={() => change("energyRating", String(rating))}><span>{["Low", "Okay", "Good", "Great", "High"][rating - 1]}</span><b>{rating}</b></button>)}</div>{errors.energyRating && <small className="field-error">{errors.energyRating}</small>}</fieldset>
    <div className="form-actions"><span><ShieldCheck size={15} /> Your activity stays private on this device.</span><button className="button button-primary" type="submit"><Check size={16} />{submitLabel}</button></div>
  </form>;
}

function HistoryPage({ activities, onEdit, onDelete }: { activities: Activity[]; onEdit: (activity: Activity) => void; onDelete: (activity: Activity) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const matching = useMemo(() => [...activities]
    .filter((activity) => activity.activityType.toLowerCase().includes(query.toLowerCase().trim()))
    .filter((activity) => !category || activity.activityType === category)
    .filter((activity) => !from || activity.date >= from)
    .filter((activity) => !to || activity.date <= to)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)), [activities, category, from, query, to]);
  const filtersActive = Boolean(query || category || from || to);
  function clearFilters() { setQuery(""); setCategory(""); setFrom(""); setTo(""); }
  return <><PageTitle eyebrow="YOUR MOVEMENT JOURNAL" title={<>Your activity, <span className="accent">your story.</span></>} description="Every walk, workout, and little win — all in one place." action={<span className="record-count">{matching.length} {matching.length === 1 ? "record" : "records"}<small> MATCHING</small></span>} />
    <div className="panel history-panel"><div className="filter-toolbar"><label className="search-field"><Search size={17} /><input placeholder="Search activities..." value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search activity name" /><kbd>⌘ K</kbd></label><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by activity category"><option value="">All activities</option>{ACTIVITY_TYPES.map((type) => <option key={type}>{type}</option>)}</select><label className="filter-date"><span>FROM</span><input aria-label="Filter from date" type="date" value={from} max={to || undefined} onChange={(event) => setFrom(event.target.value)} /></label><label className="filter-date"><span>TO</span><input aria-label="Filter to date" type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} /></label>{filtersActive && <button className="clear-filters" onClick={clearFilters}><X size={14} /> Clear</button>}</div>
      <div className="history-result-line"><span>ACTIVITY LOG</span><span>{matching.length} {matching.length === 1 ? "result" : "results"}</span></div>
      {matching.length ? <div className="history-list">{matching.map((activity) => <ActivityRow key={activity.id} activity={activity} onEdit={onEdit} onDelete={onDelete} />)}</div> : <div className="history-empty"><div className="empty-icon"><Search size={21} /></div><b>{activities.length ? "No activities match those filters." : "Your log is ready when you are."}</b><p>{activities.length ? "Try broadening your search or clearing the filters." : "Once you add an activity, you'll find it here."}</p>{filtersActive ? <button className="button button-secondary small" onClick={clearFilters}>Clear filters</button> : null}</div>}
    </div>
  </>;
}

function AnalyticsPage({ activities, goal }: { activities: Activity[]; goal: number }) {
  const weekly = getWeeklyStats(activities);
  const categories = getCategoryTotals(weekly.activities);
  const energy = weekly.activities.length ? (weekly.activities.reduce((sum, entry) => sum + entry.energyRating, 0) / weekly.activities.length).toFixed(1) : "—";
  return <><PageTitle eyebrow="PATTERNS, NOT PRESSURE" title={<>See how you <span className="accent">show up.</span></>} description="Your movement patterns, made a little easier to understand." />
    <div className="analytics-summary"><div className="analytics-stat"><span>THIS WEEK</span><b>{weekly.minutes}<small> min</small></b><i><ArrowUpRight size={14} /> {weekly.activeDays} active days</i></div><div className="analytics-stat"><span>DAILY AVERAGE</span><b>{weekly.averageMinutesPerActiveDay}<small> min</small></b><i>Per active day</i></div><div className="analytics-stat"><span>ENERGY AFTER MOVING</span><b>{energy}<small> / 5</small></b><i>Your self-reported average</i></div><div className="analytics-stat"><span>WEEKLY TARGET</span><b>{Math.min(100, Math.round((weekly.minutes / goal) * 100))}<small>%</small></b><i>{Math.max(0, goal - weekly.minutes)} min remaining</i></div></div>
    <div className="analytics-grid"><div className="panel analytics-chart-panel"><div className="panel-header"><div><div className="panel-kicker">MINUTES BY DAY</div><h2>Your last seven days</h2></div><span className="panel-chip">LOCAL CALENDAR</span></div><div className="chart-wrap analytics-line"><ResponsiveContainer width="100%" height="100%"><LineChart data={weekly.daily} margin={{ top: 20, right: 18, left: -20, bottom: 0 }}><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="var(--chart-grid)" /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 12 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 11 }} /><Tooltip contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--line)", borderRadius: 12, color: "var(--text)" }} formatter={(value) => [`${value} min`, "Activity"]} /><Line type="monotone" dataKey="minutes" stroke="#c4f06b" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: "var(--panel)", stroke: "#c4f06b" }} activeDot={{ r: 6 }} /></LineChart></ResponsiveContainer></div></div>
      <div className="panel analytics-category-panel"><div className="panel-header"><div><div className="panel-kicker">TIME WELL SPENT</div><h2>Activity categories</h2></div></div>{categories.length ? <div className="analytics-categories">{categories.map((entry, index) => <div className="category-bar-row" key={entry.name}><div><span className="category-color" style={{ background: CHART_COLORS[index % CHART_COLORS.length] }} /><b>{entry.name}</b><span>{entry.minutes} min</span></div><div className="category-bar"><i style={{ width: `${(entry.minutes / categories[0].minutes) * 100}%`, background: CHART_COLORS[index % CHART_COLORS.length] }} /></div></div>)}</div> : <div className="empty-chart compact-empty"><ActivityIcon size={24} /><b>No data yet</b><span>Log an activity to explore your patterns.</span></div>}</div>
    </div>
  </>;
}

function GoalsPage({ activities, goal, onGoalChange }: { activities: Activity[]; goal: number; onGoalChange: (goal: number) => void }) {
  const [value, setValue] = useState(String(goal));
  const [message, setMessage] = useState("");
  const weekly = getWeeklyStats(activities);
  const progress = Math.min(100, Math.round((weekly.minutes / goal) * 100));
  function saveGoal(event: FormEvent) {
    event.preventDefault();
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1 || number > 10080) { setMessage("Enter a whole number between 1 and 10,080."); return; }
    onGoalChange(number);
    setMessage("Your weekly goal has been updated.");
  }
  useEffect(() => setValue(String(goal)), [goal]);
  return <><PageTitle eyebrow="A GOAL THAT'S YOURS" title={<>Find your <span className="accent">steady pace.</span></>} description="Set a weekly target that feels right for you. You can change it anytime." />
    <div className="goal-layout"><div className="panel goal-main"><div className="panel-kicker">YOUR WEEKLY ACTIVE-MINUTE GOAL</div><div className="goal-number">{weekly.minutes}<span> / {goal} min</span></div><div className="goal-track"><div style={{ width: `${progress}%` }} /></div><div className="goal-meta"><span>{progress}% complete</span><span>{Math.max(0, goal - weekly.minutes)} minutes to go</span></div><div className="goal-week-days">{weekly.daily.map((day) => <div key={day.date} className={day.minutes > 0 ? "done" : ""}><span>{day.label.slice(0, 1)}</span><i>{day.minutes > 0 ? <Check size={13} /> : null}</i></div>)}</div><div className="goal-note"><Target size={17} /><span>You have {weekly.activeDays} active {weekly.activeDays === 1 ? "day" : "days"} this week. Keep finding the movement that works for you.</span></div></div>
      <div className="panel goal-edit"><div className="goal-edit-icon"><Target size={19} /></div><div className="panel-kicker">MAKE IT YOURS</div><h2>Choose your weekly goal</h2><p>Start with a goal that feels achievable. Small, steady progress adds up.</p><form onSubmit={saveGoal}><label className="field"><span>ACTIVE MINUTES PER WEEK</span><div className="input-suffix"><input type="number" min="1" max="10080" step="1" value={value} onChange={(event) => { setValue(event.target.value); setMessage(""); }} /><span>min</span></div></label><div className="goal-presets">{[150, 300, 450].map((preset) => <button type="button" key={preset} className={Number(value) === preset ? "selected" : ""} onClick={() => { setValue(String(preset)); setMessage(""); }}>{preset} min</button>)}</div><button className="button button-primary full-button" type="submit"><Check size={16} /> Save weekly goal</button>{message && <div className={`form-message ${message.startsWith("Enter") ? "error" : ""}`} role="status">{message}</div>}</form></div></div>
  </>;
}

function AchievementsPage({ activities, goal }: { activities: Activity[]; goal: number }) {
  const weekly = getWeeklyStats(activities);
  const activeDaysAll = new Set(activities.map((activity) => activity.date)).size;
  const totalMinutes = activities.reduce((sum, activity) => sum + activity.minutes, 0);
  const longest = getLongestStreak(activities);
  const badges = [
    { title: "First Step", description: "Log your first activity", icon: Footprints, earned: activities.length > 0, progress: activities.length ? "Unlocked" : "Log any activity" },
    { title: "Getting Started", description: "Reach 60 total active minutes", icon: Zap, earned: totalMinutes >= 60, progress: `${Math.min(60, totalMinutes)} / 60 min` },
    { title: "Consistent Mover", description: "Be active on 3 different days", icon: CalendarDays, earned: activeDaysAll >= 3, progress: `${Math.min(3, activeDaysAll)} / 3 days` },
    { title: "Goal Getter", description: "Reach your weekly activity goal", icon: Target, earned: weekly.minutes >= goal, progress: `${Math.min(goal, weekly.minutes)} / ${goal} min this week` },
    { title: "Seven-Day Champion", description: "Move on 7 days in a row", icon: Flame, earned: longest >= 7, progress: `${Math.min(7, longest)} / 7 day streak` },
  ];
  const earned = badges.filter((badge) => badge.earned).length;
  return <><PageTitle eyebrow="CELEBRATE YOUR MILESTONES" title={<>Every little win <span className="accent">counts.</span></>} description="These badges unlock as you build your own movement rhythm." action={<span className="badge-count"><Trophy size={16} /> {earned} / {badges.length} unlocked</span>} />
    <div className="achievement-banner"><div className="achievement-trophy"><Trophy size={24} /></div><div><span>YOU'RE BUILDING SOMETHING GOOD</span><h2>{earned ? `${earned} ${earned === 1 ? "milestone" : "milestones"} unlocked` : "Your first milestone is waiting"}</h2><p>Keep moving at your pace. Your next badge is closer than you think.</p></div><div className="achievement-progress"><div><i style={{ width: `${(earned / badges.length) * 100}%` }} /></div><span>{Math.round((earned / badges.length) * 100)}% COMPLETE</span></div></div>
    <div className="badge-grid">{badges.map(({ title, description, icon: Icon, earned: unlocked, progress: badgeProgress }, index) => <div className={`badge-card ${unlocked ? "unlocked" : "locked"}`} key={title}><div className={`badge-icon badge-${index}`}>{unlocked ? <Icon size={24} /> : <ShieldCheck size={22} />}</div><div className="badge-status">{unlocked ? <><Check size={12} /> UNLOCKED</> : "IN PROGRESS"}</div><h3>{title}</h3><p>{description}</p><div className="badge-progress">{badgeProgress}</div></div>)}</div>
  </>;
}

function SettingsPage({ activities, preferences, onGoalChange, onThemeChange, onAddSamples, onRemoveSamples, onReset }: { activities: Activity[]; preferences: Preferences; onGoalChange: (goal: number) => void; onThemeChange: (theme: Preferences["theme"]) => void; onAddSamples: () => void; onRemoveSamples: () => void; onReset: () => void }) {
  const [goal, setGoal] = useState(String(preferences.weeklyGoal));
  const [goalMessage, setGoalMessage] = useState("");
  const demoCount = activities.filter((activity) => activity.isDemo).length;
  function saveGoal(event: FormEvent) {
    event.preventDefault();
    const number = Number(goal);
    if (!Number.isInteger(number) || number < 1 || number > 10080) { setGoalMessage("Enter a whole number between 1 and 10,080."); return; }
    onGoalChange(number);
    setGoalMessage("Weekly goal saved.");
  }
  return <><PageTitle eyebrow="YOUR SPACE, YOUR WAY" title={<>Make FitStreak <span className="accent">feel like yours.</span></>} description="A few simple preferences. Your data always stays yours." />
    <div className="settings-layout"><div className="settings-main">
      <section className="panel settings-section"><div className="settings-section-head"><div className="settings-section-icon"><Target size={18} /></div><div><h2>Weekly movement goal</h2><p>Choose the number of active minutes you want to aim for.</p></div></div><form className="settings-inline-form" onSubmit={saveGoal}><label className="input-suffix"><input aria-label="Weekly active-minute goal" type="number" min="1" max="10080" value={goal} onChange={(event) => { setGoal(event.target.value); setGoalMessage(""); }} /><span>min / week</span></label><button className="button button-secondary small" type="submit">Save goal</button></form>{goalMessage && <small className={`form-message ${goalMessage.startsWith("Enter") ? "error" : ""}`} role="status">{goalMessage}</small>}</section>
      <section className="panel settings-section"><div className="settings-section-head"><div className="settings-section-icon"><Sun size={18} /></div><div><h2>Appearance</h2><p>Pick the look that feels best to you.</p></div></div><div className="theme-choices"><button className={preferences.theme === "dark" ? "selected" : ""} onClick={() => onThemeChange("dark")}><Moon size={17} /> Dark {preferences.theme === "dark" && <Check size={15} />}</button><button className={preferences.theme === "light" ? "selected" : ""} onClick={() => onThemeChange("light")}><Sun size={17} /> Light {preferences.theme === "light" && <Check size={15} />}</button></div></section>
      <section className="panel settings-section"><div className="settings-section-head"><div className="settings-section-icon"><Download size={18} /></div><div><h2>Your data</h2><p>Take a copy of your activity records whenever you like.</p></div></div><div className="data-actions"><button className="button button-secondary small" onClick={() => exportCsv(activities)}><Download size={15} /> Export as CSV</button><div className="privacy-inline"><ShieldCheck size={15} /> Stored locally on this device</div></div></section>
      <section className="panel settings-section"><div className="settings-section-head"><div className="settings-section-icon"><Sparkles size={18} /></div><div><h2>Demonstration data</h2><p>Preview FitStreak with fictional example activities, clearly labeled as demo.</p></div></div><div className="data-actions"><button className="button button-secondary small" onClick={onAddSamples}><Plus size={15} /> Add sample activities</button><button className="button button-quiet small" onClick={onRemoveSamples} disabled={!demoCount}><Trash2 size={14} /> Remove {demoCount ? `${demoCount} demo records` : "demo records"}</button></div><div className="settings-hint">{demoCount ? `${demoCount} demonstration ${demoCount === 1 ? "record is" : "records are"} currently in your history.` : "No demonstration data is currently saved."}</div></section>
      <section className="panel settings-section danger-zone"><div className="settings-section-head"><div className="settings-section-icon danger"><Trash2 size={18} /></div><div><h2>Reset FitStreak</h2><p>Delete all activities and preferences saved in this browser.</p></div></div><button className="button button-danger small" onClick={onReset}>Reset all app data</button></section>
    </div><aside className="panel privacy-card"><div className="privacy-shield"><ShieldCheck size={21} /></div><div className="panel-kicker">YOUR PRIVACY MATTERS</div><h3>Private by design.</h3><p>Your activity, goal, and theme are saved only in LocalStorage on this browser. FitStreak has no account, backend, or analytics service.</p><div className="privacy-points"><span><Check size={14} /> No login or account</span><span><Check size={14} /> No data sent to a server</span><span><Check size={14} /> Clear your data anytime</span></div><div className="version-line"><span>APPLICATION VERSION</span><b>1.0.0</b></div></aside></div>
  </>;
}

function TimerCard({ onSave }: { onSave: (input: ActivityInput) => void }) {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  const minutes = Math.floor(seconds / 60);
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  function save() {
    if (seconds < 1) return;
    onSave({ date: localDateKey(new Date()), activityType: "Workout", minutes: Math.max(1, minutes), energyRating: 3 });
    setSeconds(0);
    setRunning(false);
  }
  return <div className="timer-card"><div className="timer-icon"><Timer size={19} /></div><div className="timer-copy"><b>Need a little movement break?</b><span>Start a quick timer and save your session when you're done.</span></div><div className="timer-clock">{clock}</div><div className="timer-controls">{running ? <button className="button button-secondary small" onClick={() => setRunning(false)}>Pause</button> : <button className="button button-secondary small" onClick={() => setRunning(true)}>{seconds ? "Resume" : "Start"}</button>}{seconds > 0 && <><button className="button button-quiet small" onClick={() => { setSeconds(0); setRunning(false); }}>Reset</button><button className="button button-primary small" onClick={save}>Save session</button></>}</div></div>;
}

function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) { if (event.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-header"><h2 id="modal-title">{title}</h2><button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={18} /></button></div>{children}</div></div>;
}

function createDemoActivities(): Activity[] {
  const now = new Date().toISOString();
  const samples = [
    { offset: 0, activityType: "Walking", minutes: 32, energyRating: 4 },
    { offset: 1, activityType: "Yoga", minutes: 24, energyRating: 5 },
    { offset: 2, activityType: "Running", minutes: 38, energyRating: 4 },
    { offset: 3, activityType: "Cycling", minutes: 45, energyRating: 3 },
    { offset: 5, activityType: "Walking", minutes: 28, energyRating: 4 },
    { offset: 7, activityType: "Workout", minutes: 35, energyRating: 4 },
  ] as const;
  return samples.map(({ offset, ...entry }) => {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    return { id: createId(), date: localDateKey(date), ...entry, createdAt: now, updatedAt: now, isDemo: true };
  });
}

function exportCsv(activities: Activity[]) {
  const header = ["id", "date", "activityType", "minutes", "energyRating", "createdAt", "updatedAt", "isDemo"];
  const rows = activities.map((activity) => header.map((key) => csvValue(activity[key as keyof Activity])));
  const csv = [header.join(","), ...rows.map((row) => row.join(","))].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `fitstreak-activities-${localDateKey(new Date())}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function csvValue(value: unknown): string {
  const text = value === undefined ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export default App;
