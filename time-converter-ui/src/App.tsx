import { useMemo, useState } from 'react';
import {
  FiClock,
  FiCalendar,
  FiCopy,
  FiRefreshCw,
  FiZap,
  FiAlertCircle,
  FiCheckCircle
} from 'react-icons/fi';
import {
  convertDateToTimestamp,
  convertTimestampToDate
} from './api/conversion';
import {
  DateToTimestampResponse,
  TimeUnit,
  TimestampToDateResponse
} from './types/conversion';

type Tab = 'timestampToDate' | 'dateToTimestamp';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('timestampToDate');

  const [timestampValue, setTimestampValue] = useState<string>('');
  const [timestampUnit, setTimestampUnit] = useState<TimeUnit>('seconds');
  const [timestampTimezone, setTimestampTimezone] = useState<string>('UTC');
  const [timestampResult, setTimestampResult] = useState<TimestampToDateResponse | null>(null);

  const [dateValue, setDateValue] = useState<string>('');
  const [datePattern, setDatePattern] = useState<string>('dd/MM/yyyy HH:mm:ss');
  const [dateUnit, setDateUnit] = useState<TimeUnit>('seconds');
  const [dateTimezone, setDateTimezone] = useState<string>('UTC');
  const [dateResult, setDateResult] = useState<DateToTimestampResponse | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const timezones = useMemo(
    () => ['System Default', 'UTC', 'Asia/Ho_Chi_Minh', 'America/New_York', 'Europe/London', 'Asia/Tokyo'],
    []
  );

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setError('');
  };

  const handleTimestampConvert = async () => {
    setError('');
    setTimestampResult(null);
    const numericValue = Number(timestampValue);
    if (!timestampValue || Number.isNaN(numericValue)) {
      setError('Please enter a valid numeric timestamp.');
      return;
    }

    setLoading(true);
    try {
      const timezone = timestampTimezone === 'System Default' ? undefined : timestampTimezone;
      const response = await convertTimestampToDate(numericValue, timestampUnit, timezone);
      setTimestampResult(response);
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Unable to convert timestamp.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleDateConvert = async () => {
    setError('');
    setDateResult(null);
    if (!dateValue.trim() || !datePattern.trim()) {
      setError('Date and pattern are required.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        dateTime: dateValue,
        pattern: datePattern,
        unit: dateUnit,
        timezone: dateTimezone === 'System Default' ? undefined : dateTimezone
      };
      const response = await convertDateToTimestamp(payload);
      setDateResult(response);
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Unable to convert date.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (value: string) => {
    navigator.clipboard.writeText(value).catch(() => setError('Failed to copy to clipboard.'));
  };

  const applyNow = () => {
    const nowMillis = Date.now();
    const value = timestampUnit === 'seconds' ? Math.floor(nowMillis / 1000) : nowMillis;
    setTimestampValue(String(value));
  };

  const renderResult = () => {
    if (activeTab === 'timestampToDate' && timestampResult) {
      return (
        <ResultCard
          icon={<FiCalendar className="text-accent" />}
          label="Human Date"
          value={timestampResult.humanDate}
          onCopy={() => copyToClipboard(timestampResult.humanDate)}
          details={`Timezone: ${timestampResult.timezone} • Unit: ${timestampResult.unit}`}
        />
      );
    }

    if (activeTab === 'dateToTimestamp' && dateResult) {
      return (
        <ResultCard
          icon={<FiClock className="text-primary" />}
          label="Timestamp"
          value={String(dateResult.timestamp)}
          onCopy={() => copyToClipboard(String(dateResult.timestamp))}
          details={`Unit: ${dateResult.unit}`}
        />
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen pb-12">
      <header className="px-6 pt-12 pb-6 text-center">
        <div className="inline-flex items-center gap-3 rounded-full bg-white/60 px-4 py-2 text-primary shadow-soft">
          <FiZap />
          <span className="text-sm font-semibold uppercase tracking-wide">Stateless microservice</span>
        </div>
        <h1 className="mt-6 text-4xl font-semibold text-slate-900 md:text-5xl">
          Timestamp ⇄ Human Date Converter
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Convert between Unix timestamps and human-readable dates with timezone awareness.
        </p>
      </header>

      <main className="mx-auto max-w-5xl px-4">
        <section className="glass-card rounded-3xl p-6 shadow-soft md:p-10">
          <TabSwitcher activeTab={activeTab} onChange={handleTabChange} />
          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <FiAlertCircle />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {activeTab === 'timestampToDate' ? (
              <TimestampForm
                timestampValue={timestampValue}
                unit={timestampUnit}
                timezone={timestampTimezone}
                timezones={timezones}
                loading={loading}
                onValueChange={setTimestampValue}
                onUnitChange={setTimestampUnit}
                onTimezoneChange={setTimestampTimezone}
                onSubmit={handleTimestampConvert}
                onNow={applyNow}
              />
            ) : (
              <DateForm
                dateValue={dateValue}
                pattern={datePattern}
                unit={dateUnit}
                timezone={dateTimezone}
                timezones={timezones}
                loading={loading}
                onDateChange={setDateValue}
                onPatternChange={setDatePattern}
                onUnitChange={setDateUnit}
                onTimezoneChange={setDateTimezone}
                onSubmit={handleDateConvert}
              />
            )}

            <div className="rounded-2xl bg-slate-900 px-6 py-8 text-white shadow-soft">
              <h3 className="flex items-center gap-2 text-lg font-semibold">
                <FiClock className="text-accent" />
                Live Preview
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                Get results with friendly formatting and copy them to share quickly.
              </p>
              {loading && (
                <div className="mt-6 flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  <span className="text-sm text-slate-200">Working on your conversion...</span>
                </div>
              )}
              {!loading && renderResult()}
              {!loading && !timestampResult && !dateResult && (
                <div className="mt-6 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                  Results will show up here after you convert.
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

type TabSwitcherProps = {
  activeTab: Tab;
  onChange: (tab: Tab) => void;
};

function TabSwitcher({ activeTab, onChange }: TabSwitcherProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-slate-100 p-2 text-sm font-semibold text-slate-600">
      <button
        className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 transition ${
          activeTab === 'timestampToDate'
            ? 'bg-white text-slate-900 shadow-sm'
            : 'hover:bg-white/70'
        }`}
        onClick={() => onChange('timestampToDate')}
      >
        <FiCalendar />
        Timestamp → Date
      </button>
      <button
        className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 transition ${
          activeTab === 'dateToTimestamp' ? 'bg-white text-slate-900 shadow-sm' : 'hover:bg-white/70'
        }`}
        onClick={() => onChange('dateToTimestamp')}
      >
        <FiClock />
        Date → Timestamp
      </button>
    </div>
  );
}

type TimestampFormProps = {
  timestampValue: string;
  unit: TimeUnit;
  timezone: string;
  timezones: string[];
  loading: boolean;
  onValueChange: (value: string) => void;
  onUnitChange: (unit: TimeUnit) => void;
  onTimezoneChange: (timezone: string) => void;
  onSubmit: () => void;
  onNow: () => void;
};

function TimestampForm({
  timestampValue,
  unit,
  timezone,
  timezones,
  loading,
  onValueChange,
  onUnitChange,
  onTimezoneChange,
  onSubmit,
  onNow
}: TimestampFormProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-primary">
          <FiCalendar />
        </span>
        <div>
          <h3 className="text-xl font-semibold text-slate-900">Timestamp → Date</h3>
          <p className="text-sm text-slate-500">Convert any Unix timestamp to a human-readable date.</p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <label className="block text-sm font-medium text-slate-700">
          Timestamp
          <div className="mt-1 flex gap-2">
            <input
              type="text"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 outline-none focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/30"
              placeholder="Enter timestamp"
              value={timestampValue}
              onChange={(e) => onValueChange(e.target.value)}
            />
            <button
              type="button"
              className="flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-lg disabled:translate-y-0 disabled:opacity-60"
              onClick={onNow}
            >
              <FiRefreshCw />
              Now
            </button>
          </div>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-medium text-slate-700">
            Unit
            <select
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              value={unit}
              onChange={(e) => onUnitChange(e.target.value as TimeUnit)}
            >
              <option value="seconds">Seconds</option>
              <option value="milliseconds">Milliseconds</option>
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Timezone
            <select
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              value={timezone}
              onChange={(e) => onTimezoneChange(e.target.value)}
            >
              {timezones.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-3 text-center text-sm font-semibold text-white shadow-soft transition hover:shadow-lg disabled:opacity-60"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Converting...
            </>
          ) : (
            <>
              <FiZap />
              Convert
            </>
          )}
        </button>
      </div>
    </div>
  );
}

type DateFormProps = {
  dateValue: string;
  pattern: string;
  unit: TimeUnit;
  timezone: string;
  timezones: string[];
  loading: boolean;
  onDateChange: (value: string) => void;
  onPatternChange: (value: string) => void;
  onUnitChange: (unit: TimeUnit) => void;
  onTimezoneChange: (timezone: string) => void;
  onSubmit: () => void;
};

function DateForm({
  dateValue,
  pattern,
  unit,
  timezone,
  timezones,
  loading,
  onDateChange,
  onPatternChange,
  onUnitChange,
  onTimezoneChange,
  onSubmit
}: DateFormProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-accent">
          <FiClock />
        </span>
        <div>
          <h3 className="text-xl font-semibold text-slate-900">Date → Timestamp</h3>
          <p className="text-sm text-slate-500">Supply a date, pattern, unit, and timezone to convert.</p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <label className="block text-sm font-medium text-slate-700">
          Date &amp; Time
          <input
            type="text"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 outline-none focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/30"
            placeholder="25/12/2025 19:45:30"
            value={dateValue}
            onChange={(e) => onDateChange(e.target.value)}
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Pattern
          <input
            type="text"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 outline-none focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/30"
            placeholder="dd/MM/yyyy HH:mm:ss"
            value={pattern}
            onChange={(e) => onPatternChange(e.target.value)}
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-medium text-slate-700">
            Unit
            <select
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              value={unit}
              onChange={(e) => onUnitChange(e.target.value as TimeUnit)}
            >
              <option value="seconds">Seconds</option>
              <option value="milliseconds">Milliseconds</option>
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Timezone
            <select
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              value={timezone}
              onChange={(e) => onTimezoneChange(e.target.value)}
            >
              {timezones.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-3 text-center text-sm font-semibold text-white shadow-soft transition hover:shadow-lg disabled:opacity-60"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Converting...
            </>
          ) : (
            <>
              <FiZap />
              Convert
            </>
          )}
        </button>
      </div>
    </div>
  );
}

type ResultCardProps = {
  icon: JSX.Element;
  label: string;
  value: string;
  details: string;
  onCopy: () => void;
};

function ResultCard({ icon, label, value, details, onCopy }: ResultCardProps) {
  return (
    <div className="mt-6 space-y-3 rounded-xl border border-white/10 bg-white/10 p-4 text-white">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide">
          {icon}
          {label}
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white transition hover:bg-white/30"
        >
          <FiCopy />
          Copy
        </button>
      </div>
      <p className="text-2xl font-semibold leading-snug text-white">{value}</p>
      <div className="flex items-center gap-2 text-xs text-slate-200">
        <FiCheckCircle className="text-emerald-300" />
        {details}
      </div>
    </div>
  );
}

export default App;
