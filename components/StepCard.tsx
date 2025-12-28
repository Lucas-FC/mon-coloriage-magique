
import React from 'react';

interface StepCardProps {
  title: string;
  icon: string;
  children: React.ReactNode;
  isActive: boolean;
}

const StepCard: React.FC<StepCardProps> = ({ title, icon, children, isActive }) => {
  if (!isActive) return null;

  return (
    <div className="bg-white rounded-3xl p-8 shadow-2xl border-4 border-blue-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4 mb-6">
        <span className="text-4xl filter drop-shadow-sm">{icon}</span>
        <h2 className="text-3xl font-bold text-slate-900">{title}</h2>
      </div>
      {children}
    </div>
  );
};

export default StepCard;
