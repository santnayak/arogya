import React, { useState, useMemo } from 'react';
import {
  Heart,
  Activity,
  Moon,
  Footprints,
  Droplet,
  Smile,
  Plus,
  RefreshCw,
  Search,
  Bell,
  CheckCircle2,
  Clock,
  TrendingUp,
  ShieldCheck,
  LayoutDashboard,
  Clock3,
  Settings,
  X,
  Sparkles,
  BarChart3,
  Thermometer,
  Zap,
  Filter
} from 'lucide-react';

const initialVitals = [
  {
    id: 'heart-rate',
    title: 'Heart Rate',
    value: '72',
    unit: 'bpm',
    status: 'Normal',
    change: '-2 bpm vs yesterday',
    icon: Heart,
    colorScheme: {
      bg: 'bg-rose-50/80 dark:bg-rose-950/20',
      border: 'border-rose-100 dark:border-rose-900/30',
      iconBg: 'bg-rose-500 text-white shadow-sm shadow-rose-200 dark:shadow-none',
      badge: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
      text: 'text-rose-600 dark:text-rose-400',
      bar: 'bg-rose-500',
      barLight: 'bg-rose-200 dark:bg-rose-950'
    },
    chartData: [68, 70, 75, 71, 74, 69, 72]
  },
  {
    id: 'bp',
    title: 'Blood Pressure',
    value: '118/78',
    unit: 'mmHg',
    status: 'Optimal',
    change: 'Stable range',
    icon: Activity,
    colorScheme: {
      bg: 'bg-indigo-50/80 dark:bg-indigo-950/20',
      border: 'border-indigo-100 dark:border-indigo-900/30',
      iconBg: 'bg-indigo-600 text-white shadow-sm shadow-indigo-200 dark:shadow-none',
      badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
      text: 'text-indigo-600 dark:text-indigo-400',
      bar: 'bg-indigo-600',
      barLight: 'bg-indigo-200 dark:bg-indigo-950'
    },
    chartData: [120, 119, 122, 118, 117, 120, 118]
  },
  {
    id: 'sleep',
    title: 'Sleep Quality',
    value: '7.8',
    unit: 'hrs',
    status: 'Restful',
    change: '+45 mins longer',
    icon: Moon,
    colorScheme: {
      bg: 'bg-purple-50/80 dark:bg-purple-950/20',
      border: 'border-purple-100 dark:border-purple-900/30',
      iconBg: 'bg-purple-600 text-white shadow-sm shadow-purple-200 dark:shadow-none',
      badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
      text: 'text-purple-600 dark:text-purple-400',
      bar: 'bg-purple-600',
      barLight: 'bg-purple-200 dark:bg-purple-950'
    },
    chartData: [6.2, 6.8, 7.1, 8.0, 6.5, 7.2, 7.8]
  },
  {
    id: 'steps',
    title: 'Daily Activity',
    value: '8,420',
    unit: 'steps',
    status: '84% Goal',
    change: '+1,200 steps today',
    icon: Footprints,
    colorScheme: {
      bg: 'bg-amber-50/80 dark:bg-amber-950/20',
      border: 'border-amber-100 dark:border-amber-900/30',
      iconBg: 'bg-amber-500 text-white shadow-sm shadow-amber-200 dark:shadow-none',
      badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
      text: 'text-amber-600 dark:text-amber-400',
      bar: 'bg-amber-500',
      barLight: 'bg-amber-200 dark:bg-amber-950'
    },
    chartData: [5400, 7200, 8900, 6100, 9500, 10200, 8420]
  },
  {
    id: 'water',
    title: 'Hydration',
    value: '2.1',
    unit: 'Liters',
    status: 'Good',
    change: 'On track',
    icon: Droplet,
    colorScheme: {
      bg: 'bg-sky-50/80 dark:bg-sky-950/20',
      border: 'border-sky-100 dark:border-sky-900/30',
      iconBg: 'bg-sky-500 text-white shadow-sm shadow-sky-200 dark:shadow-none',
      badge: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
      text: 'text-sky-600 dark:text-sky-400',
      bar: 'bg-sky-500',
      barLight: 'bg-sky-200 dark:bg-sky-950'
    },
    chartData: [1.5, 1.8, 2.0, 2.2, 1.9, 2.4, 2.1]
  },
  {
    id: 'mood',
    title: 'Mood & Energy',
    value: 'Energetic',
    unit: 'Self-rated',
    status: 'Balanced',
    change: 'Slight increase',
    icon: Smile,
    colorScheme: {
      bg: 'bg-emerald-50/80 dark:bg-emerald-950/20',
      border: 'border-emerald-100 dark:border-emerald-900/30',
      iconBg: 'bg-emerald-500 text-white shadow-sm shadow-emerald-200 dark:shadow-none',
      badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
      text: 'text-emerald-600 dark:text-emerald-400',
      bar: 'bg-emerald-500',
      barLight: 'bg-emerald-200 dark:bg-emerald-950'
    },
    chartData: [3, 4, 3, 5, 4, 4, 5]
  }
];

const initialObservations = [
  {
    id: 1,
    time: 'Today, 09:15 AM',
    title: 'Morning Blood Pressure Check',
    category: 'Vitals',
    categoryBg: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
    details: '118/78 mmHg • Resting HR 72 bpm',
    notes: 'Recorded right after a 10-minute mindfulness & breathing session.'
  },
  {
    id: 2,
    time: 'Yesterday, 04:30 PM',
    title: 'Mild Headache Post-Workout',
    category: 'Symptoms',
    categoryBg: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
    details: 'Severity: 3/10 • Duration: ~45 mins',
    notes: 'Hydrated with electrolyte liquid; resolved after 20 mins rest.'
  },
  {
    id: 3,
    time: '2 Oct, 10:00 PM',
    title: 'Sleep Architecture Logged',
    category: 'Sleep',
    categoryBg: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
    details: 'Deep Sleep: 1.8 hrs • REM: 2.1 hrs',
    notes: 'Sync completed via local workspace wear engine.'
  },
  {
    id: 4,
    time: '1 Oct, 07:45 AM',
    title: 'Fasting Blood Glucose',
    category: 'Lab Record',
    categoryBg: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300',
    details: '92 mg/dL • Fasted for 12 hrs',
    notes: 'Optimal target fasting range maintained.'
  }
];

export default function App() {
  const [currentNav, setCurrentNav] = useState('Overview');
  const [timeRange, setTimeRange] = useState('Last 7 days');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [observations, setObservations] = useState(initialObservations);
  const [vitals, setVitals] = useState(initialVitals);

  // Modal States
  const [showSymptomModal, setShowSymptomModal] = useState(false);
  const [showMeasurementModal, setShowMeasurementModal] = useState(false);

  // Form Input States
  const [symptomName, setSymptomName] = useState('');
  const [symptomSeverity, setSymptomSeverity] = useState(3);
  const [symptomNotes, setSymptomNotes] = useState('');

  const [measurementType, setMeasurementType] = useState('Heart Rate');
  const [measurementValue, setMeasurementValue] = useState('');
  const [measurementUnit, setMeasurementUnit] = useState('bpm');
  const [measurementNotes, setMeasurementNotes] = useState('');

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showToast('Health metrics updated');
    }, 600);
  };

  const handleAddSymptom = (e) => {
    e.preventDefault();
    if (!symptomName.trim()) return;

    const newObs = {
      id: Date.now(),
      time: 'Just now',
      title: symptomName,
      category: 'Symptoms',
      categoryBg: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
      details: `Severity: ${symptomSeverity}/10`,
      notes: symptomNotes || 'No additional notes logged.'
    };

    setObservations([newObs, ...observations]);
    setShowSymptomModal(false);
    setSymptomName('');
    setSymptomSeverity(3);
    setSymptomNotes('');
    showToast('New symptom entry logged');
  };

  const handleAddMeasurement = (e) => {
    e.preventDefault();
    if (!measurementValue.trim()) return;

    const categoryBg = measurementType === 'Heart Rate'
      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
      : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300';

    const newObs = {
      id: Date.now(),
      time: 'Just now',
      title: `${measurementType} Entry`,
      category: 'Vitals',
      categoryBg,
      details: `${measurementValue} ${measurementUnit}`,
      notes: measurementNotes || 'Logged directly into local record.'
    };

    setObservations([newObs, ...observations]);

    if (measurementType.toLowerCase().includes('heart')) {
      setVitals(prev => prev.map(v => v.id === 'heart-rate' ? { ...v, value: measurementValue } : v));
    }

    setShowMeasurementModal(false);
    setMeasurementValue('');
    setMeasurementNotes('');
    showToast('Measurement successfully added');
  };

  const filteredObservations = useMemo(() => {
    if (!searchQuery.trim()) return observations;
    const q = searchQuery.toLowerCase();
    return observations.filter(
      obs => obs.title.toLowerCase().includes(q) || obs.category.toLowerCase().includes(q) || obs.notes.toLowerCase().includes(q)
    );
  }, [observations, searchQuery]);

  return (
    <div className="min-h-screen bg-[#FBFBFE] dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 font-sans flex flex-col md:flex-row transition-colors selection:bg-indigo-100 selection:text-indigo-900">

      {}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 px-4 py-3 rounded-2xl shadow-xl flex items-center space-x-2.5 animate-bounce-short border border-zinc-700/20">
          <CheckCircle2 className="w-4 h-4 text-teal-400 dark:text-teal-600" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {}
      <aside className="w-full md:w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200/80 dark:border-zinc-800 p-6 flex flex-col justify-between shrink-0 shadow-sm">
        <div>
          {/* Logo Branding */}
          <div className="flex items-center space-x-3 mb-10">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 via-indigo-600 to-rose-500 flex items-center justify-center text-white font-bold text-xl shadow-md shadow-indigo-200 dark:shadow-none">
              a
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight leading-none text-zinc-900 dark:text-white">arogya</h1>
              <span className="text-[10px] tracking-wider font-semibold text-indigo-600 dark:text-indigo-400 uppercase">Personal Health Record</span>
            </div>
          </div>

          <div className="mb-3 px-2">
            <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Your Space</p>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1.5">
            {[
              { name: 'Overview', icon: LayoutDashboard, badge: null },
              { name: 'Timeline', icon: Clock3, badge: null },
              { name: 'Vitals', icon: Activity, badge: 'Live' },
              { name: 'Symptoms', icon: Thermometer, badge: null },
              { name: 'Analytics', icon: BarChart3, badge: null },
              { name: 'Settings', icon: Settings, badge: null },
            ].map((item) => {
              const Icon = item.icon;
              const active = currentNav === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => setCurrentNav(item.name)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    active
                      ? 'bg-zinc-900 text-white dark:bg-indigo-600 dark:text-white shadow-md shadow-zinc-200 dark:shadow-none font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-teal-300' : 'text-zinc-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Privacy Footer */}
        <div className="mt-8 pt-4 border-t border-zinc-100 dark:border-zinc-800 px-1">
          <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Private by design</span>
          </div>
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            Your health data stays local in your browser instance.
          </p>
        </div>
      </aside>

      {}
      <div className="flex-1 flex flex-col min-w-0">

        <header className="h-16 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800 px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center space-x-2 text-xs text-zinc-500">
            <span>Personal health</span>
            <span>/</span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">{currentNav}</span>
          </div>

          <div className="flex items-center space-x-4">
            {/* Search Filter */}
            <div className="relative hidden sm:block">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search observations..."
                className="w-48 lg:w-64 pl-8 pr-4 py-1.5 text-xs bg-zinc-100 dark:bg-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 transition-all"
              />
            </div>

            {/* Local Badge */}
            <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/50 border border-teal-200/80 dark:border-teal-800/40 text-[10px] font-bold tracking-wider text-teal-800 dark:text-teal-300">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse"></span>
              <span>LOCAL WORKSPACE</span>
            </div>

            <button className="p-2 rounded-xl text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500"></span>
            </button>

            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
              AH
            </div>
          </div>
        </header>

        {}
        <main className="p-6 md:p-8 space-y-8 max-w-6xl mx-auto w-full">

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 tracking-widest uppercase">
                A LITTLE CLARITY, EVERY DAY
              </span>
              <h2 className="text-3xl font-serif font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 mt-1">
                Your health, in perspective.
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                A simple, vibrant picture of the observations you've recorded.
              </p>
            </div>

            <div className="flex items-center space-x-3 shrink-0">
              <button
                onClick={() => setShowSymptomModal(true)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all shadow-xs"
              >
                Record symptom
              </button>
              <button
                onClick={() => setShowMeasurementModal(true)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-teal-600 via-indigo-600 to-purple-600 hover:opacity-95 shadow-md shadow-indigo-200 dark:shadow-none transition-all flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Record measurement</span>
              </button>
            </div>
          </div>

          {}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-teal-500/10 via-indigo-500/10 to-rose-500/10 dark:from-teal-950/20 dark:via-indigo-950/20 dark:to-rose-950/20 border border-indigo-100/80 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2 text-xs font-bold text-indigo-700 dark:text-indigo-400">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Weekly Wellness Summary</span>
              </div>
              <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">All Core Vitals Are Balanced</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed">
                Your heart rate, sleep consistency, and activity levels are within target ranges. Rest quality improved by 12% over last week.
              </p>
            </div>

            <div className="flex items-center space-x-5 shrink-0 bg-white/90 dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800 shadow-sm">
              <div>
                <div className="text-3xl font-extrabold bg-gradient-to-r from-teal-600 to-indigo-600 bg-clip-text text-transparent">
                  94<span className="text-xs font-normal text-zinc-400">/100</span>
                </div>
                <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">Health Index</span>
              </div>
              <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800"></div>
              <div className="text-xs text-zinc-600 dark:text-zinc-300">
                <div className="flex items-center space-x-1 font-semibold text-teal-600 dark:text-teal-400">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>+5% this week</span>
                </div>
                <span className="text-[10px] text-zinc-400">Optimal recovery</span>
              </div>
            </div>
          </div>

          {}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
            <div>
              <h3 className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">Your recent observations</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">A rolling view of your recorded health metrics.</p>
            </div>

            <div className="flex items-center space-x-2">
              <div className="p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center space-x-1 text-xs font-medium">
                {['Last 7 days', 'Last 30 days', '3 Months'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setTimeRange(tab)}
                    className={`px-3 py-1.5 rounded-lg transition-all text-xs font-semibold ${
                      timeRange === tab
                        ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <button
                onClick={handleRefresh}
                className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all shadow-xs"
                title="Refresh Metrics"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
              </button>
            </div>
          </div>

          {}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {vitals.map((item) => {
              const Icon = item.icon;
              const { bg, border, iconBg, badge, text, bar, barLight } = item.colorScheme;
              return (
                <div
                  key={item.id}
                  className={`p-5 rounded-2xl ${bg} border ${border} shadow-xs hover:shadow-md transition-all flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2.5">
                        <div className={`p-2 rounded-xl ${iconBg}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{item.title}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${badge}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className="flex items-baseline space-x-1.5 my-2">
                      <span className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">{item.value}</span>
                      <span className="text-xs font-semibold text-zinc-500">{item.unit}</span>
                    </div>
                  </div>

                  {/* Dynamic Mini Sparklines */}
                  <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
                    <span className={`text-[11px] font-medium ${text}`}>{item.change}</span>

                    <div className="w-16 h-6 flex items-end space-x-1">
                      {item.chartData.map((val, idx) => {
                        const min = Math.min(...item.chartData);
                        const max = Math.max(...item.chartData);
                        const hPercentage = max === min ? 50 : Math.round(((val - min) / (max - min)) * 100);
                        return (
                          <div
                            key={idx}
                            style={{ height: `${Math.max(25, hPercentage)}%` }}
                            className={`w-1.5 rounded-t-sm transition-all ${
                              idx === item.chartData.length - 1 ? bar : barLight
                            }`}
                          ></div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg">
                  <Clock className="w-4 h-4" />
                </div>
                <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Observation Timeline</h4>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                {filteredObservations.length} entries
              </span>
            </div>

            <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-indigo-500 before:via-teal-500 before:to-rose-500">
              {filteredObservations.map((obs) => (
                <div key={obs.id} className="relative group">
                  {/* Timeline Dot */}
                  <div className="absolute -left-[20.5px] top-2 w-3 h-3 rounded-full bg-indigo-600 ring-4 ring-white dark:ring-zinc-900 group-hover:scale-125 transition-all"></div>

                  <div className="p-4 rounded-xl bg-zinc-50/80 dark:bg-zinc-800/40 border border-zinc-200/60 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white dark:hover:bg-zinc-800 transition-all shadow-2xs">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{obs.title}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${obs.categoryBg}`}>
                          {obs.category}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 font-medium">{obs.details}</p>
                      <p className="text-[11px] text-zinc-400 italic">{obs.notes}</p>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <span className="text-[11px] font-medium text-zinc-400">{obs.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {}
          <div className="pt-6 border-t border-zinc-200/60 dark:border-zinc-800 text-xs text-zinc-400 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>Recorded facts, thoughtfully organized.</p>
            <div className="flex items-center space-x-3">
              <span className="hover:text-zinc-600 cursor-pointer">Private</span>
              <span>•</span>
              <span className="hover:text-zinc-600 cursor-pointer">Self-hosted</span>
              <span>•</span>
              <span className="hover:text-zinc-600 cursor-pointer">Yours</span>
            </div>
          </div>

        </main>
      </div>

      {}
      {showSymptomModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 animate-scale-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
                  <Thermometer className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">Record Symptom</h3>
              </div>
              <button onClick={() => setShowSymptomModal(false)} className="p-1 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSymptom} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Symptom Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dizziness, Mild Migraine"
                  value={symptomName}
                  onChange={(e) => setSymptomName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/30 text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Severity Scale (1 - 10)</label>
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400">{symptomSeverity}/10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={symptomSeverity}
                  onChange={(e) => setSymptomSeverity(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Notes / Observations</label>
                <textarea
                  rows="3"
                  placeholder="What were you doing when this happened?"
                  value={symptomNotes}
                  onChange={(e) => setSymptomNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/30 text-zinc-900 dark:text-zinc-100"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSymptomModal(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs"
                >
                  Save Symptom
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {}
      {showMeasurementModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 animate-scale-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                  <Activity className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">Record Measurement</h3>
              </div>
              <button onClick={() => setShowMeasurementModal(false)} className="p-1 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddMeasurement} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Metric Type</label>
                <select
                  value={measurementType}
                  onChange={(e) => {
                    setMeasurementType(e.target.value);
                    if (e.target.value === 'Heart Rate') setMeasurementUnit('bpm');
                    else if (e.target.value === 'Blood Pressure') setMeasurementUnit('mmHg');
                    else if (e.target.value === 'Water Intake') setMeasurementUnit('L');
                    else if (e.target.value === 'Body Temperature') setMeasurementUnit('°F');
                  }}
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-zinc-900 dark:text-zinc-100"
                >
                  <option value="Heart Rate">Heart Rate</option>
                  <option value="Blood Pressure">Blood Pressure</option>
                  <option value="Water Intake">Water Intake</option>
                  <option value="Body Temperature">Body Temperature</option>
                </select>
              </div>

              <div className="flex space-x-3">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Value</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 72"
                    value={measurementValue}
                    onChange={(e) => setMeasurementValue(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-zinc-900 dark:text-zinc-100"
                  />
                </div>

                <div className="w-24">
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Unit</label>
                  <input
                    type="text"
                    value={measurementUnit}
                    onChange={(e) => setMeasurementUnit(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-zinc-900 dark:text-zinc-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Notes</label>
                <textarea
                  rows="2"
                  placeholder="Contextual details (e.g. Rested for 5 mins prior)"
                  value={measurementNotes}
                  onChange={(e) => setMeasurementNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-zinc-900 dark:text-zinc-100"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMeasurementModal(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
                >
                  Save Measurement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}