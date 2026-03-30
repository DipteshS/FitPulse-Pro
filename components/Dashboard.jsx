import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Flame,
  Dumbbell,
  Droplets,
  Scale,
  TrendingUp,
  Clock,
  Moon,
} from 'lucide-react';

const formatLocalDate = (date = new Date()) => date.toLocaleDateString('en-CA');

const getLastNDays = (count) =>
  Array.from({ length: count }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (count - 1 - index));
    return formatLocalDate(date);
  });

const getCurrentStreak = (workouts) => {
  const loggedDays = new Set(workouts.map((workout) => workout.date));
  if (!loggedDays.size) return 0;

  const cursor = new Date();
  if (!loggedDays.has(formatLocalDate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (loggedDays.has(formatLocalDate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
};

const getActivityMultiplier = (activityLevel) => {
  const multipliers = {
    Sedentary: 1.2,
    Light: 1.375,
    Moderate: 1.55,
    Active: 1.725,
    'Very Active': 1.9,
  };

  return multipliers[activityLevel] || 1.55;
};

const getDailyCalorieTarget = (profile) => {
  if (!profile?.height || !profile?.weight || !profile?.age) return 2200;

  const bmr = profile.gender === 'Female'
    ? (10 * profile.weight + 6.25 * profile.height - 5 * profile.age - 161)
    : (10 * profile.weight + 6.25 * profile.height - 5 * profile.age + 5);

  const goalAdjustments = {
    'Lose Weight': -300,
    Maintain: 0,
    'Build Muscle': 250,
  };

  const adjusted = bmr * getActivityMultiplier(profile.activityLevel) + (goalAdjustments[profile.goal] || 0);
  return Math.max(1200, Math.round(adjusted));
};

const getWaterTarget = (profile) => {
  if (!profile?.weight) return 2.5;
  return Math.max(2, Number((profile.weight * 0.035).toFixed(1)));
};

const getWeeklyWorkoutTarget = (activityLevel) => {
  const targets = {
    Sedentary: 2,
    Light: 3,
    Moderate: 4,
    Active: 5,
    'Very Active': 6,
  };

  return targets[activityLevel] || 4;
};

const Dashboard = ({ profile, workouts, meals, waterLogs, setWaterLogs, sleepLogs, bmiLogs }) => {
  const today = formatLocalDate();

  const dailyCalorieTarget = useMemo(() => getDailyCalorieTarget(profile), [profile]);
  const waterTarget = useMemo(() => getWaterTarget(profile), [profile]);
  const weeklyWorkoutTarget = useMemo(() => getWeeklyWorkoutTarget(profile.activityLevel), [profile.activityLevel]);
  const currentStreak = useMemo(() => getCurrentStreak(workouts), [workouts]);
  const totalCaloriesBurned = useMemo(
    () => workouts.reduce((sum, workout) => sum + Number(workout.caloriesBurned || 0), 0),
    [workouts]
  );

  const stats = useMemo(() => {
    const todayWorkouts = workouts.filter((workout) => workout.date === today);
    const todayMeals = meals.filter((meal) => meal.date === today);
    const todayWater = waterLogs.find((entry) => entry.date === today)?.amount || 0;

    const burned = todayWorkouts.reduce((sum, workout) => sum + Number(workout.caloriesBurned || 0), 0);
    const intake = todayMeals.reduce((sum, meal) => sum + Number(meal.calories || 0), 0);
    const bmi = (profile.weight / Math.pow(profile.height / 100, 2)).toFixed(1);

    return {
      burned,
      intake,
      todayWater,
      bmi,
      workoutCount: todayWorkouts.length,
    };
  }, [workouts, meals, waterLogs, today, profile]);

  const weeklyWorkoutCount = useMemo(() => {
    const recentDates = new Set(getLastNDays(7));
    return workouts.filter((workout) => recentDates.has(workout.date)).length;
  }, [workouts]);

  const chartData = useMemo(() => {
    const daily = new Map();

    workouts.forEach((workout) => {
      const entry = daily.get(workout.date) || { burned: 0, intake: 0 };
      entry.burned += Number(workout.caloriesBurned) || 0;
      daily.set(workout.date, entry);
    });

    meals.forEach((meal) => {
      const entry = daily.get(meal.date) || { burned: 0, intake: 0 };
      entry.intake += Number(meal.calories) || 0;
      daily.set(meal.date, entry);
    });

    return getLastNDays(7).map((date) => {
      const entry = daily.get(date) || { burned: 0, intake: 0 };
      return {
        name: date.split('-').slice(1).join('/'),
        burned: entry.burned,
        intake: entry.intake,
      };
    });
  }, [workouts, meals]);

  const bmiTrendData = useMemo(() => {
    if (bmiLogs && bmiLogs.length > 0) {
      const cleaned = bmiLogs.filter((entry) => Number.isFinite(entry.bmi) && entry.bmi > 0);
      const last7 = cleaned.slice(-7);
      return last7.map((entry, index) => {
        const dateLabel = entry.date.split('-').slice(1).join('/');
        const timeLabel = entry.time ? ` ${entry.time}` : ` #${index + 1}`;
        return { name: `${dateLabel}${timeLabel}`, bmi: entry.bmi };
      });
    }

    const bmi = (profile.weight / Math.pow(profile.height / 100, 2)).toFixed(1);
    return [{ name: today.split('-').slice(1).join('/'), bmi: Number(bmi) }];
  }, [bmiLogs, profile, today]);

  const sleepTrendData = useMemo(() => (
    getLastNDays(7).map((date) => {
      const log = sleepLogs?.find((entry) => entry.date === date);
      return {
        name: date.split('-').slice(1).join('/'),
        hours: log ? Number(log.hours) : 0,
      };
    })
  ), [sleepLogs]);

  const addWater = () => {
    const existing = waterLogs.find((entry) => entry.date === today);
    if (existing) {
      setWaterLogs((prev) => prev.map((entry) => (
        entry.date === today ? { ...entry, amount: entry.amount + 0.25 } : entry
      )));
    } else {
      setWaterLogs((prev) => [...prev, { date: today, amount: 0.25 }]);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative hover-zoom">
        <div className="relative z-10 space-y-3">
          <h2 className="text-3xl font-bold">Welcome back, {profile.name}</h2>
          <p className="text-blue-100 max-w-md">
            Your dashboard summarizes workouts, meals, hydration, and recovery for the last few days so you can spot patterns quickly.
          </p>
          <div className="flex gap-4 pt-2">
            <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl text-sm font-medium border border-white/30">
              BMI: {stats.bmi}
            </div>
            <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl text-sm font-medium border border-white/30">
              Goal: {profile.goal}
            </div>
          </div>
        </div>
        <div className="relative z-10 flex gap-4">
          <div className="bg-white text-blue-600 p-4 rounded-2xl flex flex-col items-center justify-center min-w-[100px]">
            <span className="text-xs font-bold uppercase opacity-60">Streak</span>
            <span className="text-2xl font-black">{currentStreak}</span>
            <span className="text-[10px] font-bold">Days</span>
          </div>
          <div className="bg-blue-500 text-white p-4 rounded-2xl flex flex-col items-center justify-center min-w-[100px] border border-blue-400">
            <span className="text-xs font-bold uppercase opacity-60">Workouts</span>
            <span className="text-2xl font-black">{workouts.length}</span>
            <span className="text-[10px] font-bold">Total</span>
          </div>
        </div>
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Calories Burned" value={`${stats.burned} kcal`} icon={Flame} color="orange" meta="Today" />
        <StatCard title="Workouts" value={`${stats.workoutCount}`} icon={Dumbbell} color="blue" meta={`${weeklyWorkoutCount} this week`} />
        <StatCard title="Water Intake" value={`${stats.todayWater.toFixed(2)} L`} icon={Droplets} color="cyan" meta="Tap + to log" onClick={addWater} showPlus />
        <StatCard title="Body Weight" value={`${profile.weight} kg`} icon={Scale} color="indigo" meta={profile.goal} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover-zoom">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="text-blue-600" /> Weekly Activity
            </h3>
            <span className="text-sm text-slate-500 dark:text-slate-400">Last 7 days</span>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorBurned" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorIntake" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="burned" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorBurned)" />
                <Area type="monotone" dataKey="intake" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorIntake)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover-zoom">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Clock className="text-orange-500" /> Goal Progress
          </h3>
          <div className="space-y-6">
            <ProgressRing label="Daily Calories" current={stats.intake} target={dailyCalorieTarget} color="blue" />
            <ProgressRing label="Water Target" current={stats.todayWater} target={waterTarget} color="cyan" unit="L" />
            <ProgressRing label="Weekly Workouts" current={weeklyWorkoutCount} target={weeklyWorkoutTarget} color="orange" />
          </div>
          <div className="mt-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-4 text-sm text-slate-500 dark:text-slate-300">
            Total calories burned from workouts: <span className="font-bold">{Math.round(totalCaloriesBurned)} kcal</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover-zoom">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Scale className="text-indigo-500" /> BMI Trend
          </h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={bmiTrendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="bmi" stroke="#6366f1" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover-zoom">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Moon className="text-blue-500" /> Sleep Trend
          </h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sleepTrendData}>
                <defs>
                  <linearGradient id="colorSleep" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} domain={[0, 10]} />
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="hours" stroke="#38bdf8" strokeWidth={3} fillOpacity={1} fill="url(#colorSleep)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color, meta, onClick, showPlus }) => {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
    orange: 'bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400',
    cyan: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-900/20 dark:text-cyan-400',
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400',
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col justify-between group hover:shadow-md transition-all hover-zoom">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${colorMap[color]}`}>
          <Icon size={24} />
        </div>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
          {meta}
        </span>
      </div>
      <div>
        <h4 className="text-slate-500 dark:text-slate-400 text-sm font-medium">{title}</h4>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold tracking-tight">{value}</span>
          {showPlus && (
            <button
              onClick={onClick}
              className="h-6 w-6 bg-blue-600 text-white rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg shadow-blue-600/20"
            >
              +
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const ProgressRing = ({ label, current, target, color, unit = '' }) => {
  const percentage = Math.min((current / target) * 100, 100);
  const colorClasses = {
    blue: 'bg-blue-600',
    cyan: 'bg-cyan-500',
    orange: 'bg-orange-500',
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-slate-500 dark:text-slate-400 font-medium">{label}</span>
        <span className="font-bold">{current}{unit} / {target}{unit}</span>
      </div>
      <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${colorClasses[color]} transition-all duration-1000 ease-out rounded-full`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default Dashboard;
