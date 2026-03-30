import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  LayoutDashboard,
  Dumbbell,
  Utensils,
  User,
  Moon,
  Trophy,
  Menu,
  LogOut,
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import WorkoutTracker from './components/WorkoutTracker';
import DietTracker from './components/DietTracker';
import Profile from './components/Profile';
import SleepTracker from './components/SleepTracker';
import Gamification from './components/Gamification';
import Auth from './components/Auth';

const formatLocalDate = (date = new Date()) => date.toLocaleDateString('en-CA');

const getCurrentStreak = (entries) => {
  const loggedDays = new Set(entries.map((entry) => entry.date));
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

const getInitial = (value) => value?.trim()?.charAt(0)?.toUpperCase() || 'F';

const App = () => {
  const [currentUser, setCurrentUser] = useState(() => sessionStorage.getItem('fp_current_user'));
  const [visitCount, setVisitCount] = useState(0);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isHydrated, setIsHydrated] = useState(false);
  const prevProfileRef = useRef(null);

  const [profile, setProfile] = useState({
    name: 'Guest',
    age: 25,
    gender: 'Male',
    height: 175,
    weight: 70,
    activityLevel: 'Moderate',
    goal: 'Maintain',
  });

  const [workouts, setWorkouts] = useState([]);
  const [meals, setMeals] = useState([]);
  const [waterLogs, setWaterLogs] = useState([]);
  const [sleepLogs, setSleepLogs] = useState([]);
  const [bmiLogs, setBmiLogs] = useState([]);

  useEffect(() => {
    if (!currentUser) return;

    setIsHydrated(false);

    const visitsKey = `fp_visits_${currentUser}`;
    const visits = parseInt(localStorage.getItem(visitsKey) || '0', 10) + 1;
    localStorage.setItem(visitsKey, String(visits));
    setVisitCount(visits);

    const savedProfile = localStorage.getItem(`fp_profile_${currentUser}`);
    const savedWorkouts = localStorage.getItem(`fp_workouts_${currentUser}`);
    const savedMeals = localStorage.getItem(`fp_meals_${currentUser}`);
    const savedWater = localStorage.getItem(`fp_water_${currentUser}`);
    const savedSleep = localStorage.getItem(`fp_sleep_${currentUser}`);
    const savedBmi = localStorage.getItem(`fp_bmi_${currentUser}`);

    if (savedProfile) {
      const parsedProfile = JSON.parse(savedProfile);
      setProfile({
        ...parsedProfile,
        name: parsedProfile?.name && parsedProfile.name !== 'Guest' ? parsedProfile.name : currentUser,
      });
    } else {
      setProfile({
        name: currentUser,
        age: 25,
        gender: 'Male',
        height: 175,
        weight: 70,
        activityLevel: 'Moderate',
        goal: 'Maintain',
      });
    }

    setWorkouts(savedWorkouts ? JSON.parse(savedWorkouts) : []);
    setMeals(savedMeals ? JSON.parse(savedMeals) : []);
    setWaterLogs(savedWater ? JSON.parse(savedWater) : []);
    setSleepLogs(savedSleep ? JSON.parse(savedSleep) : []);
    setBmiLogs(savedBmi ? JSON.parse(savedBmi) : []);
    prevProfileRef.current = null;
    setIsHydrated(true);
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && isHydrated) {
      localStorage.setItem(`fp_profile_${currentUser}`, JSON.stringify(profile));
      localStorage.setItem(`fp_workouts_${currentUser}`, JSON.stringify(workouts));
      localStorage.setItem(`fp_meals_${currentUser}`, JSON.stringify(meals));
      localStorage.setItem(`fp_water_${currentUser}`, JSON.stringify(waterLogs));
      localStorage.setItem(`fp_sleep_${currentUser}`, JSON.stringify(sleepLogs));
      localStorage.setItem(`fp_bmi_${currentUser}`, JSON.stringify(bmiLogs));
    }
  }, [currentUser, isHydrated, profile, workouts, meals, waterLogs, sleepLogs, bmiLogs]);

  useEffect(() => {
    if (!currentUser || !isHydrated) return;

    const prev = prevProfileRef.current;
    const { height, weight } = profile;
    if (!height || !weight) return;

    if (prev && prev.height === height && prev.weight === weight) {
      return;
    }

    const bmi = Number((weight / Math.pow(height / 100, 2)).toFixed(1));
    if (!Number.isFinite(bmi) || bmi <= 0) return;

    const today = formatLocalDate();
    const last = bmiLogs[bmiLogs.length - 1];

    if (last && last.date === today && last.bmi === bmi) {
      prevProfileRef.current = { height, weight };
      return;
    }

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setBmiLogs((prevLogs) => [...prevLogs, { date: today, time, bmi }]);
    prevProfileRef.current = { height, weight };
  }, [currentUser, isHydrated, profile, bmiLogs]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const currentStreak = useMemo(() => getCurrentStreak(workouts), [workouts]);

  const handleLogin = (username) => {
    setCurrentUser(username);
    sessionStorage.setItem('fp_current_user', username);
  };

  const handleTitleClick = () => setActiveTab('dashboard');

  const handleLogout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('fp_current_user');
    setActiveTab('dashboard');
  };

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'workouts', label: 'Workouts', icon: Dumbbell },
    { id: 'diet', label: 'Diet & Nutrition', icon: Utensils },
    { id: 'sleep', label: 'Sleep & Recovery', icon: Moon },
    { id: 'gamification', label: 'Achievements', icon: Trophy },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  if (!currentUser) {
    return <Auth onLogin={handleLogin} isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            profile={profile}
            workouts={workouts}
            meals={meals}
            waterLogs={waterLogs}
            setWaterLogs={setWaterLogs}
            sleepLogs={sleepLogs}
            bmiLogs={bmiLogs}
          />
        );
      case 'workouts':
        return <WorkoutTracker workouts={workouts} setWorkouts={setWorkouts} />;
      case 'diet':
        return <DietTracker meals={meals} setMeals={setMeals} profile={profile} />;
      case 'sleep':
        return <SleepTracker sleepLogs={sleepLogs} setSleepLogs={setSleepLogs} />;
      case 'profile':
        return <Profile profile={profile} setProfile={setProfile} visits={visitCount} />;
      case 'gamification':
        return <Gamification workouts={workouts} />;
      default:
        return (
          <Dashboard
            profile={profile}
            workouts={workouts}
            meals={meals}
            waterLogs={waterLogs}
            setWaterLogs={setWaterLogs}
            sleepLogs={sleepLogs}
            bmiLogs={bmiLogs}
          />
        );
    }
  };

  return (
    <div className={`min-h-screen flex animated-bg app-shell ${isDarkMode ? 'dark text-white' : 'light bg-slate-50 text-slate-900'}`}>
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} app-sidebar sidebar-anim flex flex-col h-screen sticky top-0 z-50`}>
        <div className="p-6 flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg text-white">
            <Activity size={24} />
          </div>
          {isSidebarOpen && (
            <button
              onClick={handleTitleClick}
              className="text-xl font-bold tracking-tight title-shadow hover:text-blue-200 transition-colors"
            >
              FitPulse<span className="text-blue-600">Pro</span>
            </button>
          )}
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              data-active={activeTab === item.id}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all app-nav-button ${
                activeTab === item.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <item.icon size={20} />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`w-full flex items-center py-2 transition-colors ${
              isSidebarOpen ? 'gap-4 px-4 justify-start' : 'px-2 justify-center'
            } text-slate-500 dark:text-slate-300 hover:text-blue-600`}
          >
            {isDarkMode ? '☀' : '🌙'}
            {isSidebarOpen && <span className="font-medium">{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>

          <button
            onClick={handleLogout}
            title="Logout"
            className={`w-full flex items-center py-2 transition-colors ${
              isSidebarOpen ? 'gap-4 px-4 justify-start' : 'px-2 justify-center'
            } text-slate-500 dark:text-red-400 hover:text-red-600`}
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-medium">Logout</span>}
          </button>

          <button
            onClick={toggleSidebar}
            title={isSidebarOpen ? 'Collapse Sidebar' : 'Expand Sidebar'}
            className={`w-full flex items-center py-2 transition-colors ${
              isSidebarOpen ? 'gap-4 px-4 justify-start' : 'px-2 justify-center'
            } text-slate-500 dark:text-slate-300 hover:text-blue-600`}
          >
            <Menu size={20} />
            {isSidebarOpen && <span className="font-medium">Collapse</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-x-hidden">
        <header className="h-20 flex items-center justify-between px-8 sticky top-0 z-40 app-header">
          <div>
            <h2 className="text-2xl font-bold capitalize title-shadow">{activeTab.replace('-', ' ')}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Welcome back, {profile.name}!
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium">Current Streak</p>
              <p className="text-xs text-blue-600 font-bold tracking-widest">
                {currentStreak > 0 ? `${currentStreak} DAY${currentStreak === 1 ? '' : 'S'} ACTIVE` : 'START YOUR FIRST STREAK'}
              </p>
            </div>
            <div className="h-10 w-10 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center overflow-hidden border-2 border-white dark:border-slate-800 shadow-sm">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt={`${profile.name} avatar`} className="h-full w-full object-cover" />
              ) : (
                <span className="text-sm font-bold uppercase">{getInitial(profile.name || currentUser)}</span>
              )}
            </div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">{renderContent()}</div>
      </main>
    </div>
  );
};

export default App;
