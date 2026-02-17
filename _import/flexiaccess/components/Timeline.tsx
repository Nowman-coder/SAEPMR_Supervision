import React, { useState } from 'react';
import { Step, Status, Notification } from '../types';
import StatusBadge from './StatusBadge';
import { Train, Bus, Plane, Car, User, Bell, ChevronDown, ChevronUp, CheckCircle, Info, AlertTriangle } from 'lucide-react';

interface TimelineProps {
  steps: Step[];
  compact?: boolean;
}

const NotificationItem: React.FC<{ note: Notification }> = ({ note }) => {
  const getIcon = () => {
    switch (note.type) {
      case 'success': return <CheckCircle size={14} className="text-white" />;
      case 'warning': return <AlertTriangle size={14} className="text-white" />;
      default: return <Info size={14} className="text-white" />;
    }
  };

  const getBg = () => {
    switch (note.type) {
      case 'success': return 'bg-alert-success';
      case 'warning': return 'bg-alert-warning';
      default: return 'bg-secondary';
    }
  };

  return (
    <div className="flex gap-3 py-2 border-l-2 border-gray-100 pl-4 relative group">
       {!note.isRead && <div className="absolute left-[-5px] top-4 w-2 h-2 rounded-full bg-blue-500"></div>}
       <div className={`w-6 h-6 rounded-full ${getBg()} flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm`}>
          {getIcon()}
       </div>
       <div>
          <p className="text-sm text-text-primary font-medium">{note.message}</p>
          <span className="text-xs text-text-secondary">{note.timestamp}</span>
       </div>
    </div>
  );
};

const Timeline: React.FC<TimelineProps> = ({ steps, compact = false }) => {
  // Logic to toggle notifications
  const [expandedSteps, setExpandedSteps] = useState<Record<string, boolean>>({});

  const toggleNotifications = (stepId: string) => {
    setExpandedSteps(prev => ({...prev, [stepId]: !prev[stepId]}));
  };

  const getIcon = (mode: string) => {
    switch (mode) {
      case 'train': return <Train className="w-5 h-5" />;
      case 'bus': return <Bus className="w-5 h-5" />;
      case 'plane': return <Plane className="w-5 h-5" />;
      case 'car': return <Car className="w-5 h-5" />;
      default: return <Train className="w-5 h-5" />;
    }
  };

  const getStatusStyles = (status: Status) => {
     switch (status) {
      case 'pending': return 'bg-status-pendingBg text-status-pending';
      case 'assigned': return 'bg-status-assignedBg text-status-assigned';
      case 'in-progress': return 'bg-status-progressBg text-status-progress';
      case 'completed': return 'bg-status-completedBg text-status-completed';
      default: return 'bg-gray-100 text-gray-500';
    }
  };

  return (
    <div className="flex flex-col space-y-0">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const statusStyle = getStatusStyles(step.status);
        const hasNotifications = step.notifications && step.notifications.length > 0;
        const isExpanded = expandedSteps[step.id] || (step.status === 'in-progress' && !compact);

        return (
          <div key={step.id} className="flex">
            {/* Left Column: Icon & Line */}
            <div className="flex flex-col items-center mr-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center z-10 ${statusStyle} ring-4 ring-white`}>
                {getIcon(step.mode)}
              </div>
              {!isLast && (
                <div className="w-0.5 flex-grow bg-border-default border-l-2 border-dashed border-gray-300 -my-2 py-4"></div>
              )}
            </div>

            {/* Right Column: Content */}
            <div className={`pb-8 flex-1 ${compact ? 'pt-1' : 'pt-2'}`}>
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-semibold text-text-primary text-sm uppercase tracking-wide">
                  {step.mode}
                </h4>
                <StatusBadge status={step.status} />
              </div>
              
              <div className="text-base sm:text-lg text-text-primary font-medium mb-1">
                {step.from} <span className="text-secondary mx-1">→</span> {step.to}
              </div>

              <div className="text-sm text-text-secondary flex items-center gap-2">
                <span>{step.departureTime}</span>
                <span>-</span>
                <span>{step.arrivalTime}</span>
              </div>

              {!compact && step.agent && (
                <div className="mt-3 flex items-center gap-2">
                    <div className="flex items-center bg-bg-secondary p-2 rounded-lg w-fit border border-gray-100">
                      <div className="w-6 h-6 rounded-full bg-secondary text-white flex items-center justify-center text-xs mr-2">
                        <User size={14} />
                      </div>
                      <span className="text-xs text-text-primary font-medium">{step.agent.name}</span>
                    </div>
                </div>
              )}

              {/* Notification Accordion */}
              {!compact && hasNotifications && (
                <div className="mt-4">
                   <button 
                      onClick={() => toggleNotifications(step.id)}
                      className="flex items-center gap-2 text-xs font-semibold text-secondary hover:text-secondary-hover transition-colors mb-2"
                   >
                      <Bell size={12} />
                      {step.notifications?.length} Notifications liées
                      {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                   </button>
                   
                   {isExpanded && (
                     <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 animate-fade-in">
                        <div className="flex justify-end mb-2">
                           <button className="text-[10px] text-text-secondary hover:text-primary uppercase font-bold tracking-wider">
                              Tout marquer comme lu
                           </button>
                        </div>
                        <div className="space-y-1">
                           {step.notifications?.map(note => (
                              <NotificationItem key={note.id} note={note} />
                           ))}
                        </div>
                     </div>
                   )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Timeline;
