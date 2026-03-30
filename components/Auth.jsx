import React, { useState } from 'react';
import { Activity, Lock, User as UserIcon, ArrowRight } from 'lucide-react';

const Auth = ({ onLogin, isDarkMode, setIsDarkMode }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Please fill in all fields.');
      return;
    }

    const accounts = JSON.parse(localStorage.getItem('fp_accounts') || '[]');

    if (isLogin) {
      const user = accounts.find((account) => account.username === username && account.password === password);
      if (user) {
        onLogin(username);
      } else {
        setError('Invalid username or password.');
      }
      return;
    }

    if (accounts.find((account) => account.username === username)) {
      setError('Username already exists.');
      return;
    }

    accounts.push({ username, password });
    localStorage.setItem('fp_accounts', JSON.stringify(accounts));
    onLogin(username);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 relative overflow-hidden auth-shell ${isDarkMode ? 'dark' : 'light'}`}>
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-6xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 items-center">
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full text-xs font-black tracking-widest bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300">
                FITNESS TRACKER
              </span>
              <button
                type="button"
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="px-3 py-1 rounded-full text-xs font-bold bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:shadow-sm transition-all"
              >
                {isDarkMode ? 'Light mode' : 'Dark mode'}
              </button>
            </div>

            <div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight auth-title">
                FitPulse<span className="text-blue-600">Pro</span> keeps your fitness logs in one place.
              </h1>
              <p className="text-slate-500 mt-4 max-w-2xl auth-body">
                Track workouts, meals, hydration, sleep, and profile changes in a single local dashboard built for quick daily updates.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover-zoom auth-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">What you can track</h3>
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500"></div>
              </div>
              <div className="text-sm text-slate-500 space-y-2 auth-body">
                <p>Workout logs with sets, reps, weight, duration, and calories burned</p>
                <p>Meals with calories, protein, carbs, and fats</p>
                <p>Water intake and sleep entries with weekly trends</p>
                <p>Profile-based BMI and calorie targets that update over time</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 hover-zoom auth-card">
                <div className="font-bold text-sm mb-1">Workout Log</div>
                <div className="text-xs text-slate-500 auth-body">Record exercises and review progress from the dashboard.</div>
              </div>
              <div className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 hover-zoom auth-card">
                <div className="font-bold text-sm mb-1">Meal Tracker</div>
                <div className="text-xs text-slate-500 auth-body">Log daily food intake and compare it with your goal.</div>
              </div>
              <div className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 hover-zoom auth-card">
                <div className="font-bold text-sm mb-1">Recovery</div>
                <div className="text-xs text-slate-500 auth-body">Monitor sleep quality and hydration alongside workouts.</div>
              </div>
            </div>
          </div>

          <div className="w-full max-w-md lg:justify-self-end">
            <div className="text-center mb-8 auth-right">
              <div className="inline-flex p-3 bg-blue-600 rounded-2xl text-white shadow-xl shadow-blue-600/20 mb-4">
                <Activity size={32} />
              </div>
              <h2 className="text-3xl font-black tracking-tight">FitPulse<span className="text-blue-600">Pro</span></h2>
              <p className="text-slate-500 mt-2">Sign in to continue tracking your progress.</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-slate-800 hover-zoom auth-card">
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl mb-8">
                <button
                  onClick={() => setIsLogin(true)}
                  className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${isLogin ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600' : 'text-slate-500'}`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setIsLogin(false)}
                  className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${!isLogin ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600' : 'text-slate-500'}`}
                >
                  Register
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-bold rounded-xl border border-red-100 dark:border-red-900/30">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-widest ml-1">Username</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <UserIcon size={18} />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter username"
                      className="w-full bg-slate-50 dark:bg-slate-800 border-none py-3 pl-12 pr-4 rounded-xl outline-none ring-2 ring-transparent focus:ring-blue-600/50 transition-all text-sm"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-widest ml-1">Password</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Lock size={18} />
                    </div>
                    <input
                      type="password"
                      placeholder="••••••••"
                      className="w-full bg-slate-50 dark:bg-slate-800 border-none py-3 pl-12 pr-4 rounded-xl outline-none ring-2 ring-transparent focus:ring-blue-600/50 transition-all text-sm"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 group"
                >
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </form>

              <div className="mt-8 text-center text-xs text-slate-400 font-medium">
                <p>Accounts and fitness entries are stored locally on this device.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
