
import React, { useState } from 'react';
import { Plus, Trash2, Dumbbell, Clock, Flame } from 'lucide-react';

const WorkoutTracker = ({ workouts, setWorkouts }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({
    exercise: '',
    sets: 3,
    reps: 10,
    weight: 0,
    duration: 30,
    caloriesBurned: 150
  });

  const handleAdd = (e) => {
    e.preventDefault();
    const newWorkout = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('en-CA'),
      ...formData
    };
    setWorkouts([newWorkout, ...workouts]);
    setShowAdd(false);
    setFormData({ exercise: '', sets: 3, reps: 10, weight: 0, duration: 30, caloriesBurned: 150 });
  };

  const deleteWorkout = (id) => {
    setWorkouts(workouts.filter(w => w.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold">Workout Log</h3>
          <p className="text-sm text-slate-500">Track your daily exercises and sets</p>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="bg-blue-600 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
        >
          <Plus size={20} /> Add Workout
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm animate-in slide-in-from-top-4 duration-300 hover-zoom">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500">Exercise Name</label>
              <input 
                required
                className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none ring-2 ring-transparent focus:ring-blue-600/50 transition-all"
                placeholder="e.g. Bench Press"
                value={formData.exercise}
                onChange={e => setFormData({...formData, exercise: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
               <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500">Sets</label>
                <input 
                  type="number"
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none"
                  value={formData.sets}
                  onChange={e => setFormData({...formData, sets: parseInt(e.target.value)})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500">Reps</label>
                <input 
                  type="number"
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none"
                  value={formData.reps}
                  onChange={e => setFormData({...formData, reps: parseInt(e.target.value)})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-500">Weight (kg)</label>
                <input 
                  type="number"
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none"
                  value={formData.weight}
                  onChange={e => setFormData({...formData, weight: parseInt(e.target.value)})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500">Duration (min)</label>
              <input 
                type="number"
                className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none"
                value={formData.duration}
                onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500">Calories Burned</label>
              <input 
                type="number"
                className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none"
                value={formData.caloriesBurned}
                onChange={e => setFormData({...formData, caloriesBurned: parseInt(e.target.value)})}
              />
            </div>
          </div>
          <div className="mt-8 flex gap-4">
            <button type="submit" className="flex-1 bg-blue-600 text-white p-3 rounded-xl font-bold hover:bg-blue-700 transition-all">Save Activity</button>
            <button type="button" onClick={() => setShowAdd(false)} className="flex-1 bg-slate-100 dark:bg-slate-800 p-3 rounded-xl font-bold hover:bg-slate-200 transition-all">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {workouts.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 hover-zoom">
             <Dumbbell className="mx-auto text-slate-300 mb-4" size={48} />
             <p className="text-slate-500">No workouts logged yet. Start today!</p>
          </div>
        ) : (
          workouts.map(workout => (
            <div key={workout.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative group hover-zoom">
              <button 
                onClick={() => deleteWorkout(workout.id)}
                className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 size={18} />
              </button>
              <div className="flex items-center gap-4 mb-4">
                 <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 p-3 rounded-2xl">
                    <Dumbbell size={24} />
                 </div>
                 <div>
                    <h4 className="font-bold text-lg">{workout.exercise}</h4>
                    <p className="text-xs text-slate-400 font-medium">{workout.date}</p>
                 </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl flex items-center gap-3">
                   <Clock className="text-blue-500" size={16} />
                   <span className="text-sm font-semibold">{workout.duration}m</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl flex items-center gap-3">
                   <Flame className="text-orange-500" size={16} />
                   <span className="text-sm font-semibold">{workout.caloriesBurned} kcal</span>
                </div>
              </div>
              <div className="mt-6 flex justify-between items-center pt-6 border-t border-slate-100 dark:border-slate-800">
                 <div className="flex gap-2">
                    <div className="bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-lg text-xs font-bold text-blue-600">{workout.sets} Sets</div>
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 rounded-lg text-xs font-bold text-indigo-600">{workout.reps} Reps</div>
                 </div>
                 <div className="text-sm font-black text-slate-700 dark:text-slate-300">{workout.weight}kg</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default WorkoutTracker;
