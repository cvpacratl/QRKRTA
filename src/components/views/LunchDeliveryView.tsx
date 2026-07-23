import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Utensils, CheckCircle2, Clock, AlertTriangle, UserCheck } from 'lucide-react';

export const LunchDeliveryView: React.FC = () => {
  const { students, lunch, deliverLunchQR } = useApp();

  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [mealType, setMealType] = useState('Standard Meal');
  const [filter, setFilter] = useState<'all' | 'delivered' | 'pending'>('all');

  const today = new Date().toISOString().split('T')[0];
  const deliveredToday = lunch.filter(l => l.date === today && l.status === 'delivered');
  const totalStudents = students.filter(s => s.status === 'active').length;
  const percentage = totalStudents > 0 ? Math.round((deliveredToday.length / totalStudents) * 100) : 0;

  const handleDeliver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    deliverLunchQR(selectedStudentId, 'Cafeteria Counter 1', mealType);
    setSelectedStudentId('');
  };

  const getStudentLunchStatus = (studentId: string) => {
    return lunch.find(l => l.studentId === studentId && l.date === today);
  };

  const displayList = students.filter(s => {
    const l = getStudentLunchStatus(s.id);
    if (filter === 'delivered') return l?.status === 'delivered';
    if (filter === 'pending') return !l || l.status !== 'delivered';
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Utensils className="w-5 h-5 text-indigo-600" /> Cafeteria Meal Pass Verification
        </h2>
        <p className="text-xs text-slate-500">
          Meal distribution scanner with duplicate claim prevention.
        </p>
      </div>

      {/* Daily Meal Progress Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-2 text-xs">
          <span className="font-bold text-slate-700 uppercase tracking-wider">
            Daily Lunch Service Progress
          </span>
          <span className="font-extrabold text-indigo-600">
            {deliveredToday.length} / {totalStudents} Meals ({percentage}%)
          </span>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-500 rounded-full"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Deliver Meal Form */}
        <div className="lg:col-span-5">
          <Card className="p-6">
            <h3 className="font-bold text-sm text-slate-900 mb-4">
              Verify & Issue Meal
            </h3>

            <form onSubmit={handleDeliver} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Select Student
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 font-medium"
                >
                  <option value="">-- Choose Student --</option>
                  {students.map(s => {
                    const l = getStudentLunchStatus(s.id);
                    return (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.id}) {l?.status === 'delivered' ? '✓ CLAIMED' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Meal Plan Category
                </label>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 rounded-xl border border-slate-200 font-medium"
                >
                  <option value="Standard Meal">Standard Healthy Meal</option>
                  <option value="Vegetarian Special">Vegetarian Special</option>
                  <option value="Allergy-Free Meal">Allergy-Free / Gluten-Free</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={!selectedStudentId}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" /> Issue Meal Pass
              </button>
            </form>
          </Card>
        </div>

        {/* Right: Roster Meal Status Table */}
        <div className="lg:col-span-7">
          <Card>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <h3 className="font-bold text-sm text-slate-900">
                Meal Roster Verification Log
              </h3>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-[11px]">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-2.5 py-1 rounded-lg font-semibold ${filter === 'all' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter('delivered')}
                  className={`px-2.5 py-1 rounded-lg font-semibold ${filter === 'delivered' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}
                >
                  Delivered ({deliveredToday.length})
                </button>
                <button
                  onClick={() => setFilter('pending')}
                  className={`px-2.5 py-1 rounded-lg font-semibold ${filter === 'pending' ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-500'}`}
                >
                  Pending ({totalStudents - deliveredToday.length})
                </button>
              </div>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {displayList.map(st => {
                const rec = getStudentLunchStatus(st.id);
                const isClaimed = rec?.status === 'delivered';

                return (
                  <div
                    key={st.id}
                    className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={st.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                        alt={st.name}
                        className="w-8 h-8 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <div className="font-bold text-slate-900">{st.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {st.id} • Class {st.class}-{st.section}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <Badge variant={isClaimed ? 'success' : 'warning'}>
                        {isClaimed ? 'DELIVERED' : 'PENDING'}
                      </Badge>
                      {isClaimed && rec && (
                        <span className="font-mono text-[10px] text-slate-400 block mt-1">
                          {new Date(rec.timestamp).toLocaleTimeString()}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
