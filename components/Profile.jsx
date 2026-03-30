import React, { useEffect, useState } from 'react';
import { User, Scale, Activity, Target } from 'lucide-react';

const getInitial = (value) => value?.trim()?.charAt(0)?.toUpperCase() || 'F';

const Profile = ({ profile, setProfile, visits = 0 }) => {
  const [justSaved, setJustSaved] = useState(false);
  const [keyHint, setKeyHint] = useState('');
  const [draft, setDraft] = useState(profile);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDraft((prev) => ({
      ...prev,
      [name]: name === 'age' || name === 'height' || name === 'weight' ? parseFloat(value) : value,
    }));
  };

  const handleSave = () => {
    setProfile({ ...draft });
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1500);
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setDraft((prev) => ({ ...prev, avatarUrl: reader.result }));
      setProfile((prev) => ({ ...prev, avatarUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarRemove = () => {
    setDraft((prev) => ({ ...prev, avatarUrl: '' }));
    setProfile((prev) => ({ ...prev, avatarUrl: '' }));
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      setKeyHint('Press Update Details to save changes.');
      setTimeout(() => setKeyHint(''), 1500);
    }
  };

  const bmiValue = draft.weight / Math.pow(draft.height / 100, 2);
  const bmi = bmiValue.toFixed(1);
  const bmiStatus = bmiValue < 18.5
    ? { label: 'Underweight', color: 'text-cyan-500' }
    : bmiValue < 25
      ? { label: 'Normal', color: 'text-emerald-500' }
      : bmiValue < 30
        ? { label: 'Overweight', color: 'text-orange-500' }
        : { label: 'Obese', color: 'text-rose-500' };
  const bmr = draft.gender === 'Male'
    ? (10 * draft.weight + 6.25 * draft.height - 5 * draft.age + 5)
    : (10 * draft.weight + 6.25 * draft.height - 5 * draft.age - 161);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-8 items-center hover-zoom">
        <div className="relative">
          <div className="h-32 w-32 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center overflow-hidden border-4 border-blue-50 shadow-inner text-3xl font-black text-blue-700 dark:text-blue-100">
            {draft.avatarUrl ? (
              <img src={draft.avatarUrl} alt={`${draft.name} avatar`} className="h-full w-full object-cover" />
            ) : (
              <span>{getInitial(draft.name)}</span>
            )}
          </div>
          <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-2 rounded-xl shadow-lg border-2 border-white">
            <User size={16} />
          </div>
        </div>
        <div className="text-center md:text-left flex-1">
          <h2 className="text-3xl font-bold tracking-tight mb-1">{draft.name}</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">{draft.goal} Phase</p>
          <div className="mt-2 text-xs font-semibold text-slate-400 dark:text-slate-500">
            Visits: {visits}
          </div>
          <div className="mt-4">
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                Change Photo
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
              {draft.avatarUrl && (
                <button
                  type="button"
                  onClick={handleAvatarRemove}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 dark:bg-red-900/20 text-sm font-semibold text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                >
                  Remove Photo
                </button>
              )}
            </div>
          </div>
          <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4">
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
              <span className="opacity-60 text-xs">BMI:</span> {bmi}
              <span className={`text-xs font-black uppercase tracking-widest ${bmiStatus.color}`}>
                {bmiStatus.label}
              </span>
            </div>
            <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
              <span className="opacity-60 text-xs">BMR:</span> {Math.round(bmr)} kcal
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 hover-zoom">
          <h3 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Activity className="text-blue-600" /> Bio Information
          </h3>
          <div className="grid grid-cols-2 gap-6">
            <Input label="Name" name="name" value={draft.name} onChange={handleChange} onKeyDown={handleKeyPress} />
            <Input label="Age" name="age" type="number" value={draft.age} onChange={handleChange} />
            <Input label="Height (cm)" name="height" type="number" value={draft.height} onChange={handleChange} />
            <Input label="Weight (kg)" name="weight" type="number" value={draft.weight} onChange={handleChange} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-500">Gender</label>
            <select
              name="gender"
              value={draft.gender}
              onChange={handleChange}
              className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <button
            onClick={handleSave}
            className="w-full bg-blue-600 text-white p-3 rounded-xl font-bold hover:bg-blue-700 transition-all"
          >
            Update Details
          </button>
          {justSaved && (
            <div className="text-xs font-bold text-emerald-500 text-center">Updated</div>
          )}
          {keyHint && (
            <div className="text-xs font-semibold text-slate-400 text-center">{keyHint}</div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 hover-zoom">
          <h3 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Target className="text-orange-500" /> Fitness Goals
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500">Main Goal</label>
              <select
                name="goal"
                value={draft.goal}
                onChange={handleChange}
                className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none ring-2 ring-transparent focus:ring-orange-500/30 transition-all"
              >
                <option value="Lose Weight">Lose Weight</option>
                <option value="Maintain">Maintain Weight</option>
                <option value="Build Muscle">Build Muscle</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500">Activity Level</label>
              <select
                name="activityLevel"
                value={draft.activityLevel}
                onChange={handleChange}
                className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none ring-2 ring-transparent focus:ring-blue-500/30 transition-all"
              >
                <option value="Sedentary">Sedentary (Office job)</option>
                <option value="Light">Lightly Active</option>
                <option value="Moderate">Moderately Active</option>
                <option value="Active">Very Active</option>
                <option value="Very Active">Professional Athlete</option>
              </select>
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-2xl space-y-2 mt-4">
            <h4 className="font-bold text-blue-600 text-sm uppercase">Daily Estimate</h4>
            <p className="text-xs leading-relaxed text-blue-700/80 dark:text-blue-400">
              Based on your <strong>{draft.activityLevel}</strong> activity, you should aim for approximately <strong>{Math.round(bmr * 1.5)} calories</strong> daily to {draft.goal.toLowerCase()}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const Input = ({ label, ...props }) => (
  <div className="space-y-2">
    <label className="text-sm font-semibold text-slate-500">{label}</label>
    <input
      {...props}
      className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none ring-2 ring-transparent focus:ring-blue-600/50 transition-all"
    />
  </div>
);

export default Profile;
