import React, { useMemo, useState } from 'react';
import { Moon, Sunrise, Bed, AlarmClock, Plus, Trash2 } from 'lucide-react';

const SleepTracker = ({ sleepLogs, setSleepLogs }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toLocaleDateString('en-CA'),
    hours: 7.5,
    quality: 4,
    note: ''
  });

  const weeklyStats = useMemo(() => {
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toLocaleDateString('en-CA');
    });
    const logs = sleepLogs.filter(l => last7.includes(l.date));
    const total = logs.reduce((s, l) => s + l.hours, 0);
    const avg = logs.length ? total / logs.length : 0;
    const best = logs.reduce((m, l) => Math.max(m, l.hours), 0);
    return { avg, best, count: logs.length };
  }, [sleepLogs]);

  const handleAdd = (e) => {
    e.preventDefault();
    const entry = { id: Date.now().toString(), ...formData, hours: Number(formData.hours), quality: Number(formData.quality) };
    setSleepLogs([entry, ...sleepLogs]);
    setShowAdd(false);
    setFormData({
      date: new Date().toLocaleDateString('en-CA'),
      hours: 7.5,
      quality: 4,
      note: ''
    });
  };

  const deleteLog = (id) => setSleepLogs(sleepLogs.filter(l => l.id !== id));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <StatCard title="Avg Sleep" value={`${weeklyStats.avg.toFixed(1)} hrs`} icon={Moon} />
        <StatCard title="Best Night" value={`${weeklyStats.best.toFixed(1)} hrs`} icon={Sunrise} />
        <StatCard title="Logs (7d)" value={`${weeklyStats.count}`} icon={AlarmClock} />
      </div>

      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold">Sleep Log</h3>
          <p className="text-sm text-slate-500">Track your recovery and rest quality</p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="bg-indigo-600 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20"
        >
          <Plus size={20} /> Add Sleep
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover-zoom">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500">Date</label>
              <input
                type="date"
                className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500">Hours Slept</label>
              <input
                type="number"
                step="0.1"
                min="0"
                className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none"
                value={formData.hours}
                onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500">Quality (1–5)</label>
              <select
                className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none"
                value={formData.quality}
                onChange={(e) => setFormData({ ...formData, quality: e.target.value })}
              >
                {[1, 2, 3, 4, 5].map(q => (
                  <option key={q} value={q}>{q}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-500">Note</label>
              <input
                type="text"
                placeholder="e.g. Late workout"
                className="w-full bg-slate-50 dark:bg-slate-800 border-none p-3 rounded-xl outline-none"
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              />
            </div>
          </div>
          <div className="mt-8 flex gap-4">
            <button type="submit" className="flex-1 bg-indigo-600 text-white p-3 rounded-xl font-bold hover:bg-indigo-700 transition-all">Save Sleep</button>
            <button type="button" onClick={() => setShowAdd(false)} className="flex-1 bg-slate-100 dark:bg-slate-800 p-3 rounded-xl font-bold hover:bg-slate-200 transition-all">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sleepLogs.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 hover-zoom">
            <Bed className="mx-auto text-slate-300 mb-4" size={48} />
            <p className="text-slate-500">No sleep logged yet. Add your first entry!</p>
          </div>
        ) : (
          sleepLogs.map((log) => (
            <div key={log.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative hover-zoom">
              <button
                onClick={() => deleteLog(log.id)}
                className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 transition-opacity"
              >
                <Trash2 size={18} />
              </button>
              <div className="flex items-center gap-4 mb-4">
                <div className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 p-3 rounded-2xl">
                  <Moon size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg">{log.hours} hrs</h4>
                  <p className="text-xs text-slate-400 font-medium">{log.date}</p>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <div className="text-sm font-semibold text-slate-500">Quality</div>
                <div className="text-sm font-bold">{'★'.repeat(log.quality)}</div>
              </div>
              {log.note && (
                <div className="mt-4 text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3">
                  {log.note}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon }) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 hover-zoom">
    <div className="flex items-center gap-4">
      <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600">
        <Icon size={22} />
      </div>
      <div>
        <div className="text-sm text-slate-500 font-medium">{title}</div>
        <div className="text-xl font-bold">{value}</div>
      </div>
    </div>
  </div>
);

export default SleepTracker;
