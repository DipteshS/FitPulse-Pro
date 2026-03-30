import React from 'react';
import { Trophy, Star, Shield, Zap, Medal } from 'lucide-react';

const formatLocalDate = (date = new Date()) => date.toLocaleDateString('en-CA');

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

const Gamification = ({ workouts }) => {
  const totalCalories = workouts.reduce((sum, workout) => sum + Number(workout.caloriesBurned || 0), 0);
  const points = workouts.length * 100 + totalCalories / 10;
  const level = Math.floor(points / 500) + 1;
  const nextLevelPoints = level * 500;
  const progress = (points % 500) / 5;
  const currentStreak = getCurrentStreak(workouts);

  const achievements = [
    { title: 'First Step', desc: 'Log your first workout', icon: Zap, unlocked: workouts.length >= 1 },
    { title: 'Week Warrior', desc: 'Log 7 workouts total', icon: Shield, unlocked: workouts.length >= 7 },
    { title: 'Calorie Crusher', desc: 'Burn 5000 total calories', icon: Flame, unlocked: totalCalories >= 5000 },
    { title: 'Iron Lift', desc: 'Log a weight over 100kg', icon: Medal, unlocked: workouts.some((workout) => workout.weight >= 100) },
    { title: 'Consistency King', desc: 'Maintain a 30-day streak', icon: Star, unlocked: currentStreak >= 30 },
    { title: 'Elite Athlete', desc: 'Reach level 10', icon: Trophy, unlocked: level >= 10 },
  ];

  return (
    <div className="space-y-10">
      <div className="bg-slate-900 rounded-[3rem] p-10 text-white relative overflow-hidden hover-zoom">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="h-40 w-40 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-2xl shadow-orange-500/20 border-8 border-slate-800">
            <Trophy size={64} className="text-white" />
          </div>
          <div className="flex-1 space-y-4">
            <div>
              <span className="text-sm font-black text-orange-500 uppercase tracking-[0.3em]">Level {level}</span>
              <h2 className="text-5xl font-black">Training Milestones</h2>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-bold">
                <span>{Math.round(points)} XP</span>
                <span>Next Level: {nextLevelPoints} XP</span>
              </div>
              <div className="h-4 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700 p-1">
                <div className="h-full bg-gradient-to-r from-orange-500 to-yellow-400 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 h-full w-1/2 bg-gradient-to-l from-white/5 to-transparent skew-x-12 transform translate-x-20"></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {achievements.map((achievement) => (
          <div
            key={achievement.title}
            className={`p-8 rounded-[2rem] border transition-all hover-zoom ${
              achievement.unlocked
                ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm'
                : 'bg-slate-50 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800 opacity-50 grayscale'
            }`}
          >
            <div className={`h-16 w-16 rounded-2xl flex items-center justify-center mb-6 ${achievement.unlocked ? 'bg-orange-100 text-orange-600' : 'bg-slate-200 text-slate-400'}`}>
              <achievement.icon size={32} />
            </div>
            <h4 className="text-xl font-bold mb-2">{achievement.title}</h4>
            <p className="text-slate-500 text-sm">{achievement.desc}</p>
            {achievement.unlocked && (
              <div className="mt-4 flex items-center gap-2 text-emerald-500 text-xs font-black uppercase">
                <Star size={12} fill="currentColor" /> Unlocked
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const Flame = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
);

export default Gamification;
