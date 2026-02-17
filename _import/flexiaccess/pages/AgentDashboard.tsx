import React, { useState } from 'react';
import FlexiCard from '../components/Card';
import FlexiButton from '../components/Button';
import StatusBadge from '../components/StatusBadge';
import { MOCK_MISSIONS } from '../constants';
import { Mission, Status } from '../types';
import { ClipboardList, Clock, CheckCircle, MapPin, Briefcase } from 'lucide-react';

interface AgentDashboardProps {
   onMissionSelect: (mission: Mission) => void;
}

const AgentDashboard: React.FC<AgentDashboardProps> = ({ onMissionSelect }) => {
  const [activeTab, setActiveTab] = useState<'todo' | 'progress' | 'done'>('progress');

  const filterMissions = (tab: string) => {
    return MOCK_MISSIONS.filter(m => {
      if (tab === 'todo') return m.step.status === 'assigned' || m.step.status === 'pending';
      if (tab === 'progress') return m.step.status === 'in-progress';
      if (tab === 'done') return m.step.status === 'completed';
      return false;
    });
  };

  const missions = filterMissions(activeTab);

  const StatCard = ({ label, count, color }: { label: string, count: number, color: string }) => (
    <FlexiCard noPadding className={`p-4 border-l-4 ${color}`}>
      <div className="text-text-secondary text-sm font-medium">{label}</div>
      <div className="text-3xl font-bold text-text-primary mt-1">{count}</div>
    </FlexiCard>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
         <div>
            <h1 className="text-3xl font-bold text-text-primary">Dashboard</h1>
            <p className="text-text-secondary">Bienvenue, Agent Sophie.</p>
         </div>
         <div className="text-right text-sm text-text-secondary bg-white px-3 py-1 rounded-lg border border-gray-200">
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Missions aujourd'hui" count={12} color="border-blue-500" />
        <StatCard label="En cours" count={filterMissions('progress').length} color="border-status-progress" />
        <StatCard label="Terminées" count={filterMissions('done').length} color="border-status-completed" />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Sidebar Navigation */}
        <div className="hidden lg:block lg:col-span-1 space-y-2">
           <FlexiCard noPadding className="overflow-hidden">
              <nav className="flex flex-col">
                 <button className="flex items-center gap-3 px-6 py-4 bg-blue-50 text-secondary font-semibold border-l-4 border-secondary">
                    <ClipboardList size={20} /> Dashboard
                 </button>
                 <button className="flex items-center gap-3 px-6 py-4 text-text-secondary hover:bg-gray-50 transition-colors">
                    <Briefcase size={20} /> Mes Missions
                 </button>
                 <button className="flex items-center gap-3 px-6 py-4 text-text-secondary hover:bg-gray-50 transition-colors">
                    <Clock size={20} /> Historique
                 </button>
              </nav>
           </FlexiCard>
        </div>

        {/* Missions List */}
        <div className="lg:col-span-3">
           <FlexiCard>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                 <h2 className="text-xl font-bold">Liste des missions</h2>
                 <div className="flex bg-gray-100 p-1 rounded-xl">
                    <button 
                      onClick={() => setActiveTab('todo')}
                      className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'todo' ? 'bg-white shadow text-text-primary' : 'text-text-secondary'}`}
                    >
                       À venir
                    </button>
                    <button 
                      onClick={() => setActiveTab('progress')}
                      className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'progress' ? 'bg-white shadow text-text-primary' : 'text-text-secondary'}`}
                    >
                       En cours
                    </button>
                    <button 
                      onClick={() => setActiveTab('done')}
                      className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'done' ? 'bg-white shadow text-text-primary' : 'text-text-secondary'}`}
                    >
                       Terminées
                    </button>
                 </div>
              </div>

              <div className="space-y-4">
                 {missions.length === 0 && (
                   <div className="text-center py-10 text-text-disabled">Aucune mission trouvée pour ce statut.</div>
                 )}
                 {missions.map(mission => (
                    <MissionItem key={mission.id} mission={mission} onSelect={() => onMissionSelect(mission)} />
                 ))}
              </div>
           </FlexiCard>
        </div>
      </div>
    </div>
  );
};

const MissionItem: React.FC<{ mission: Mission, onSelect: () => void }> = ({ mission, onSelect }) => {
  const isProgress = mission.step.status === 'in-progress';
  
  return (
    <div className={`border rounded-2xl p-5 transition-all hover:shadow-md ${isProgress ? 'border-status-progress bg-orange-50/30' : 'border-border-default'}`}>
       <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-status-assignedBg text-status-assigned flex items-center justify-center font-bold">
               {mission.step.mode === 'train' ? 'TR' : 'AV'}
             </div>
             <div>
                <h3 className="font-bold text-text-primary">{mission.step.from} → {mission.step.to}</h3>
                <div className="text-xs text-text-secondary flex items-center gap-1">
                   <Clock size={12} /> {mission.step.departureTime} - {mission.step.arrivalTime}
                </div>
             </div>
          </div>
          <StatusBadge status={mission.step.status} />
       </div>

       <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-white p-3 rounded-xl border border-gray-100">
             <div className="text-xs text-text-secondary mb-1">Passager PMR</div>
             <div className="font-semibold text-sm">{mission.passengerName}</div>
          </div>
          <div className="bg-white p-3 rounded-xl border border-gray-100">
             <div className="text-xs text-text-secondary mb-1">Besoins</div>
             <div className="flex flex-wrap gap-1">
                {mission.needs.map(n => (
                   <span key={n} className="text-[10px] bg-secondary/10 text-secondary px-2 py-0.5 rounded">{n}</span>
                ))}
             </div>
          </div>
       </div>

       <div className="flex gap-2 justify-end mt-2">
          {mission.step.status === 'assigned' && (
             <FlexiButton size="sm" fullWidth onClick={onSelect}>Prendre en charge</FlexiButton>
          )}
          {mission.step.status === 'in-progress' && (
             <>
                <FlexiButton variant="text" size="sm" className="text-alert-warning" onClick={onSelect}>Signaler problème</FlexiButton>
                <FlexiButton size="sm" className="bg-status-completed hover:bg-green-600" onClick={onSelect}>Terminer Mission</FlexiButton>
             </>
          )}
          {mission.step.status === 'completed' && (
             <FlexiButton variant="secondary" size="sm" onClick={onSelect}>Voir détails</FlexiButton>
          )}
           {/* Fallback for other statuses to view details */}
           {(mission.step.status === 'pending') && (
               <FlexiButton variant="secondary" size="sm" onClick={onSelect}>Voir détails</FlexiButton>
           )}
       </div>
    </div>
  );
};

export default AgentDashboard;
