
import React, { useState } from 'react';
import { Plus, Utensils, Apple, Coffee, Pizza, Trash2 } from 'lucide-react';

const DietTracker = ({ meals, setMeals, profile }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  });

  const today = new Date().toLocaleDateString('en-CA');
  const todayMeals = meals.filter(m => m.date === today);
  const totals = todayMeals.reduce((acc, m) => ({
    c: acc.c + m.calories,
    p: acc.p + m.protein,
    cb: acc.cb + m.carbs,
    f: acc.f + m.fat
  }), { c: 0, p: 0, cb: 0, f: 0 });

  const handleAdd = (e) => {
    e.preventDefault();
    const newMeal = {
      id: Date.now().toString(),
      date: today,
      ...formData
    };
    setMeals([newMeal, ...meals]);
    setShowAdd(false);
    setFormData({ name: '', calories: 0, protein: 0, carbs: 0, fat: 0 });
  };

  return (
    <div className="space-y-8">
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <MacroStat label="Calories" value={totals.c} target={2500} color="blue" />
        <MacroStat label="Protein" value={totals.p} target={150} color="orange" unit="g" />
        <MacroStat label="Carbs" value={totals.cb} target={300} color="cyan" unit="g" />
        <MacroStat label="Fats" value={totals.f} target={80} color="indigo" unit="g" />
      </div>

      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">Today's Meals</h3>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-emerald-600 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20"
        >
          <Plus size={20} /> Add Meal
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm animate-in zoom-in-95 duration-200 hover-zoom">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 col-span-full">
              <label className="text-sm font-semibold text-slate-500">Meal Name</label>
              <input 
                required
                className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none ring-2 ring-transparent focus:ring-emerald-600/50 transition-all"
                placeholder="e.g. Grilled Chicken Salad"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500">Calories</label>
              <input type="number" required className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none" value={formData.calories} onChange={e => setFormData({...formData, calories: parseInt(e.target.value)})} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500">P (g)</label>
                <input type="number" className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none" value={formData.protein} onChange={e => setFormData({...formData, protein: parseInt(e.target.value)})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500">C (g)</label>
                <input type="number" className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none" value={formData.carbs} onChange={e => setFormData({...formData, carbs: parseInt(e.target.value)})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500">F (g)</label>
                <input type="number" className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none" value={formData.fat} onChange={e => setFormData({...formData, fat: parseInt(e.target.value)})} />
              </div>
            </div>
          </div>
          <button type="submit" className="w-full mt-6 bg-emerald-600 text-white p-3 rounded-xl font-bold hover:bg-emerald-700 transition-all">Log Meal</button>
        </form>
      )}

      <div className="space-y-4">
        {todayMeals.length === 0 ? (
          <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl hover-zoom">
             <Utensils className="mx-auto text-slate-300 mb-4" size={40} />
             <p className="text-slate-400 font-medium">No meals logged for today.</p>
          </div>
        ) : (
          todayMeals.map(meal => (
            <div key={meal.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between group transition-all hover:border-emerald-500/50 hover-zoom">
              <div className="flex items-center gap-6">
                <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl">
                   <Pizza size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg">{meal.name}</h4>
                  <p className="text-sm text-slate-400 font-bold">{meal.calories} kcal</p>
                </div>
              </div>
              <div className="flex items-center gap-8">
                 <div className="hidden md:flex gap-4">
                    <MacroBadge label="P" val={meal.protein} color="orange" />
                    <MacroBadge label="C" val={meal.carbs} color="cyan" />
                    <MacroBadge label="F" val={meal.fat} color="indigo" />
                 </div>
                 <button 
                  onClick={() => setMeals(meals.filter(m => m.id !== meal.id))}
                  className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const MacroStat = ({ label, value, target, color, unit = "" }) => {
  const percentage = Math.min((value / target) * 100, 100);
  const colorMap = {
    blue: 'bg-blue-600',
    orange: 'bg-orange-600',
    cyan: 'bg-cyan-600',
    indigo: 'bg-indigo-600',
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover-zoom">
      <div className="flex justify-between items-center mb-3 text-sm font-bold opacity-70">
        <span>{label}</span>
        <span>{value}{unit}</span>
      </div>
      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full mb-2">
        <div className={`h-full ${colorMap[color]} rounded-full transition-all duration-700`} style={{width: `${percentage}%`}} />
      </div>
      <div className="text-[10px] uppercase font-black text-slate-400 text-right">Target {target}{unit}</div>
    </div>
  );
};

const MacroBadge = ({ label, val, color }) => {
  const colorMap = {
    orange: 'bg-orange-50 text-orange-600',
    cyan: 'bg-cyan-50 text-cyan-600',
    indigo: 'bg-indigo-50 text-indigo-600'
  };
  return (
    <div className={`px-3 py-1 rounded-lg text-xs font-black flex items-center gap-1 ${colorMap[color]}`}>
       <span className="opacity-50">{label}:</span> {val}g
    </div>
  );
};

export default DietTracker;
