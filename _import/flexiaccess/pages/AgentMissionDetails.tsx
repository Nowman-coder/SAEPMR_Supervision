import React, { useState } from 'react';
import { Mission, MissionLog, Baggage, Status } from '../types';
import FlexiCard from '../components/Card';
import FlexiButton from '../components/Button';
import StatusBadge from '../components/StatusBadge';
import { Phone, MapPin, QrCode, Camera, Check, AlertTriangle, Box, Clock, ChevronRight } from 'lucide-react';

interface AgentMissionDetailsProps {
  mission: Mission;
  onBack: () => void;
}

const AgentMissionDetails: React.FC<AgentMissionDetailsProps> = ({ mission, onBack }) => {
  // Local State for interactions
  const [status, setStatus] = useState<Status>(mission.step.status);
  const [paxScanned, setPaxScanned] = useState(false);
  const [baggages, setBaggages] = useState<Baggage[]>(mission.baggages);
  const [logs, setLogs] = useState<MissionLog[]>([]);
  const [exceptionDetails, setExceptionDetails] = useState('');
  const [exceptionType, setExceptionType] = useState('Toilettes');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Helper to simulate Toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Actions
  const handleStatusChange = (newStatus: Status) => {
    setStatus(newStatus);
    if (newStatus === 'in-progress') {
       showToast("PMR notifié : Prise en charge en cours");
       addLog('standard', 'Prise en charge commencée');
    } else if (newStatus === 'completed') {
       showToast("PMR notifié : Étape terminée");
       addLog('standard', 'Mission terminée');
    }
  };

  const simulateScanPax = () => {
    setPaxScanned(true);
    showToast("QR Passager validé ✅");
    addLog('standard', 'Passager scanné');
  };

  const simulateScanBag = (bagId: string) => {
    setBaggages(prev => prev.map(b => b.id === bagId ? { ...b, status: 'scanned' } : b));
    showToast("Bagage scanné ✅");
  };

  const addException = () => {
    addLog('exception', `Arrêt : ${exceptionType}`, exceptionDetails);
    showToast(`PMR notifié : Arrêt exceptionnel (${exceptionType})`);
    setExceptionDetails('');
  };

  const addLog = (type: 'standard' | 'exception', title: string, details?: string) => {
    const newLog: MissionLog = {
      id: Date.now().toString(),
      type,
      title,
      details,
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const allBagsScanned = baggages.every(b => b.status === 'scanned');
  const canFinish = status === 'in-progress' && paxScanned && allBagsScanned;

  return (
    <div className="animate-fade-in relative">
       {/* Toast Notification Simulation */}
       {toastMessage && (
         <div className="fixed top-24 right-4 z-50 bg-gray-900 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-bounce-in">
            <Check size={18} className="text-primary" />
            <span className="font-medium">{toastMessage}</span>
         </div>
       )}

      <div className="flex items-center gap-2 mb-6 cursor-pointer text-text-secondary hover:text-primary" onClick={onBack}>
         <ChevronRight className="rotate-180" size={20} />
         <span>Retour au Dashboard</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Mission Info & Actions */}
        <div className="lg:col-span-7 flex flex-col gap-6">
           {/* Header */}
           <FlexiCard>
              <div className="flex justify-between items-start mb-4">
                 <div>
                    <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                       {mission.step.mode === 'train' ? 'Train' : 'Avion'} 
                       <span className="text-gray-300">|</span> 
                       {mission.step.from} → {mission.step.to}
                    </h1>
                    <div className="mt-2 text-text-secondary font-medium">Étape 2/4 du voyage global</div>
                 </div>
                 <StatusBadge status={status} />
              </div>
           </FlexiCard>

           {/* Passenger Info */}
           <FlexiCard>
              <h3 className="text-lg font-bold mb-4">Passager PMR</h3>
              <div className="flex items-center gap-4 mb-4">
                 <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xl">
                    {mission.passengerName.charAt(0)}
                 </div>
                 <div className="flex-1">
                    <div className="text-xl font-bold text-text-primary">{mission.passengerName}</div>
                    <div className="flex gap-2 mt-1">
                       {mission.needs.map(n => (
                          <span key={n} className="px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded text-xs font-semibold">{n}</span>
                       ))}
                    </div>
                 </div>
                 <FlexiButton variant="secondary" size="sm" className="rounded-full w-10 h-10 p-0 flex items-center justify-center">
                    <Phone size={18} />
                 </FlexiButton>
              </div>
           </FlexiCard>

           {/* Itinerary */}
           <FlexiCard>
              <h3 className="text-lg font-bold mb-4">Itinéraire</h3>
              <div className="relative pl-6 border-l-2 border-dashed border-gray-200 space-y-8">
                 <div className="relative">
                    <div className="absolute -left-[31px] w-4 h-4 rounded-full bg-secondary ring-4 ring-white"></div>
                    <div className="text-sm text-text-secondary">{mission.step.departureTime}</div>
                    <div className="font-bold text-text-primary">{mission.step.from}</div>
                    <div className="text-xs text-text-secondary mt-1 flex items-center gap-1"><MapPin size={12}/> Hall 1, Point Rencontre</div>
                 </div>
                 <div className="relative">
                    <div className="absolute -left-[31px] w-4 h-4 rounded-full bg-primary ring-4 ring-white"></div>
                    <div className="text-sm text-text-secondary">{mission.step.arrivalTime}</div>
                    <div className="font-bold text-text-primary">{mission.step.to}</div>
                 </div>
              </div>
           </FlexiCard>

           {/* ACTIONS - CRITICAL US */}
           <FlexiCard className={`${status === 'in-progress' ? 'border-primary ring-1 ring-primary' : ''}`}>
              <h3 className="text-lg font-bold mb-4">Actions de mission</h3>
              
              <div className="flex flex-col gap-3">
                 {status === 'assigned' && (
                    <div className="grid grid-cols-2 gap-4">
                       <FlexiButton variant="secondary" className="border-alert-warning text-alert-warning hover:bg-orange-50" onClick={() => showToast("PMR notifié : Agent en route")}>
                          Je suis en route
                       </FlexiButton>
                       <FlexiButton onClick={() => handleStatusChange('in-progress')}>
                          Commencer prise en charge
                       </FlexiButton>
                    </div>
                 )}

                 {status === 'in-progress' && (
                    <div className="space-y-4">
                       {!canFinish && (
                          <div className="bg-orange-50 border border-orange-200 p-3 rounded-xl flex items-start gap-3 text-sm text-orange-800">
                             <AlertTriangle size={16} className="mt-0.5" />
                             <p>Veuillez scanner le passager et tous les bagages pour terminer la mission.</p>
                          </div>
                       )}
                       <FlexiButton 
                          fullWidth 
                          className={canFinish ? 'bg-status-completed hover:bg-green-600' : 'opacity-50 cursor-not-allowed bg-gray-300'}
                          disabled={!canFinish}
                          onClick={() => handleStatusChange('completed')}
                       >
                          Terminer la mission
                       </FlexiButton>
                    </div>
                 )}

                 {status === 'completed' && (
                    <div className="p-4 bg-green-50 text-green-800 rounded-xl flex items-center gap-3">
                       <Check size={20} /> Mission terminée avec succès.
                    </div>
                 )}

                 <div className="pt-4 mt-2 border-t border-gray-100 flex justify-center">
                    <button className="text-alert-error text-sm font-medium hover:underline flex items-center gap-2">
                       <AlertTriangle size={14} /> Signaler un problème
                    </button>
                 </div>
              </div>
           </FlexiCard>

           {/* EXCEPTION LOGGER (US6/7) */}
           {status === 'in-progress' && (
              <FlexiCard>
                 <h3 className="text-lg font-bold mb-4">Arrêt exceptionnel</h3>
                 <div className="flex gap-4 mb-4">
                    <select 
                       className="border border-border-default rounded-xl px-4 py-2 bg-white flex-1"
                       value={exceptionType}
                       onChange={(e) => setExceptionType(e.target.value)}
                    >
                       <option>Toilettes</option>
                       <option>Duty Free</option>
                       <option>Pause Médicale</option>
                       <option>Autre</option>
                    </select>
                    <FlexiButton size="sm" onClick={addException}>Ajouter l'arrêt</FlexiButton>
                 </div>
                 <input 
                    type="text" 
                    placeholder="Détails (optionnel)" 
                    className="w-full border border-border-default rounded-xl px-4 py-2 text-sm"
                    value={exceptionDetails}
                    onChange={(e) => setExceptionDetails(e.target.value)}
                 />

                 {/* Mini Log */}
                 {logs.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-border-default">
                       <h4 className="text-xs font-bold text-text-secondary uppercase mb-3">Historique Mission</h4>
                       <div className="space-y-3">
                          {logs.map(log => (
                             <div key={log.id} className="flex gap-3 text-sm">
                                <span className="text-text-secondary font-mono text-xs pt-0.5">{log.timestamp}</span>
                                <div>
                                   <div className={`font-medium ${log.type === 'exception' ? 'text-alert-warning' : 'text-text-primary'}`}>
                                      {log.title}
                                   </div>
                                   {log.details && <div className="text-text-secondary text-xs">{log.details}</div>}
                                </div>
                             </div>
                          ))}
                       </div>
                    </div>
                 )}
              </FlexiCard>
           )}
        </div>

        {/* RIGHT COLUMN: Scanner & Bags */}
        <div className="lg:col-span-5 flex flex-col gap-6">
           
           {/* SCANNER MODULE (US3) */}
           <FlexiCard className="border-[3px] border-secondary overflow-hidden relative">
              <div className="bg-gray-900 h-64 flex flex-col items-center justify-center text-white p-6 relative">
                 <QrCode size={64} className="mb-4 opacity-50" />
                 <p className="font-semibold mb-1">Scanner QR Passager</p>
                 <p className="text-xs text-gray-400 text-center">Placez le code dans le cadre</p>
                 
                 {/* Scanner Overlay */}
                 <div className="absolute inset-8 border-2 border-secondary rounded-lg opacity-50">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-secondary -mt-1 -ml-1"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-secondary -mt-1 -mr-1"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-secondary -mb-1 -ml-1"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-secondary -mb-1 -mr-1"></div>
                 </div>

                 {paxScanned && (
                    <div className="absolute inset-0 bg-status-completed/90 flex flex-col items-center justify-center animate-fade-in">
                       <Check size={48} className="text-white mb-2" />
                       <span className="text-white font-bold text-lg">QR Passager Validé</span>
                    </div>
                 )}
              </div>
              
              <div className="p-4 bg-white border-t border-gray-100 flex flex-col gap-2">
                 <FlexiButton 
                    variant="secondary" 
                    size="sm" 
                    fullWidth 
                    onClick={simulateScanPax} 
                    disabled={paxScanned}
                 >
                    <Camera size={16} className="mr-2" /> Simuler scan QR Passager
                 </FlexiButton>
                 <FlexiButton 
                    variant="secondary" 
                    size="sm" 
                    fullWidth 
                    onClick={() => {
                        // Find first unscanned bag
                        const nextBag = baggages.find(b => b.status === 'pending');
                        if(nextBag) simulateScanBag(nextBag.id);
                    }}
                    disabled={baggages.every(b => b.status === 'scanned')}
                 >
                    <Box size={16} className="mr-2" /> Simuler scan QR Bagage
                 </FlexiButton>
              </div>
           </FlexiCard>

           {/* BAGGAGE LIST */}
           <FlexiCard>
              <div className="flex justify-between items-center mb-4">
                 <h3 className="text-lg font-bold">Bagages du passager</h3>
                 <span className="bg-gray-100 text-text-secondary px-2 py-1 rounded text-xs font-bold">
                    {baggages.filter(b => b.status === 'scanned').length} / {baggages.length}
                 </span>
              </div>

              <div className="space-y-3">
                 {baggages.map(bag => (
                    <div key={bag.id} className={`flex items-center gap-3 p-3 rounded-xl border ${bag.status === 'scanned' ? 'border-status-completed bg-green-50' : 'border-border-default'}`}>
                       <div className="w-10 h-10 bg-white rounded-lg border border-gray-200 flex items-center justify-center">
                          <Box size={20} className="text-secondary" />
                       </div>
                       <div className="flex-1">
                          <div className="font-semibold text-sm text-text-primary">{bag.type}</div>
                          <div className="text-xs text-text-secondary">{bag.weight} • {bag.ref}</div>
                       </div>
                       {bag.status === 'scanned' ? (
                          <div className="w-8 h-8 bg-status-completed rounded-full flex items-center justify-center text-white">
                             <Check size={16} />
                          </div>
                       ) : (
                          <button 
                             className="text-xs text-secondary underline"
                             onClick={() => simulateScanBag(bag.id)}
                          >
                             Force check
                          </button>
                       )}
                    </div>
                 ))}
                 {baggages.length === 0 && (
                    <div className="text-sm text-text-secondary text-center py-4 italic">Aucun bagage enregistré.</div>
                 )}
              </div>
           </FlexiCard>
        </div>
      </div>
    </div>
  );
};

export default AgentMissionDetails;
