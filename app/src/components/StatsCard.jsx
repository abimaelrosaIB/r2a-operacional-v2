import React from 'react';

export default function StatsCard({ icon: Icon, label, value, trend }) {
  return (
    <div className="card">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-gray-50 rounded-lg text-gray-900">
          <Icon size={24} />
        </div>
        <span className="text-sm font-semibold text-emerald-600">{trend}</span>
      </div>
      <h4 className="text-gray-500 text-sm mb-2">{label}</h4>
      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}
