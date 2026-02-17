import React, { useState } from 'react';
import { Menu, X, Bell, User } from 'lucide-react';
import CheckInFlow from './pages/CheckInFlow';
import TripDetails from './pages/TripDetails';
import AgentDashboard from './pages/AgentDashboard';
import AgentMissionDetails from './pages/AgentMissionDetails';
import { MOCK_TRIP } from './constants';
import { Mission } from './types';

const App: React.FC = () => {
  // Simple view router state
  const [currentView, setCurrentView] = useState<'checkin' | 'details' | 'agent' | 'agent-details'>('checkin');
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleMissionSelect = (mission: Mission) => {
    setSelectedMission(mission);
    setCurrentView('agent-details');
  };

  const renderView = () => {
    switch (currentView) {
      case 'checkin': return <CheckInFlow />;
      case 'details': return <TripDetails trip={MOCK_TRIP} />;
      case 'agent': return <AgentDashboard onMissionSelect={handleMissionSelect} />;
      case 'agent-details': 
        return selectedMission ? (
          <AgentMissionDetails mission={selectedMission} onBack={() => setCurrentView('agent')} />
        ) : (
          <AgentDashboard onMissionSelect={handleMissionSelect} />
        );
      default: return <CheckInFlow />;
    }
  };

  return (
    <div className="min-h-screen bg-bg-secondary font-sans text-text-primary">
      {/* Navbar Desktop */}
      <nav className="h-20 bg-white border-b border-border-default shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('details')}>
             <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">F</div>
             <span className="font-display font-light text-2xl tracking-wide text-text-primary">Flexi Access</span>
          </div>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center space-x-8 font-display font-light text-lg">
             <button 
                onClick={() => setCurrentView('details')}
                className={`transition-colors ${currentView === 'details' ? 'text-primary font-medium' : 'text-text-primary hover:text-secondary'}`}
             >
                Mes Voyages
             </button>
             <button 
                onClick={() => setCurrentView('checkin')}
                className={`transition-colors ${currentView === 'checkin' ? 'text-primary font-medium' : 'text-text-primary hover:text-secondary'}`}
             >
                Check-in
             </button>
             <button 
                onClick={() => setCurrentView('agent')}
                className={`transition-colors ${currentView === 'agent' || currentView === 'agent-details' ? 'text-primary font-medium' : 'text-text-primary hover:text-secondary'}`}
             >
                Espace Agent
             </button>
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-6">
             <div className="relative cursor-pointer">
                <Bell className="text-text-secondary hover:text-primary transition-colors" />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-alert-warning text-white text-[10px] rounded-full flex items-center justify-center">2</span>
             </div>
             <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
                <div className="text-right hidden lg:block">
                   <div className="text-sm font-semibold">Alice Moreau</div>
                   <div className="text-xs text-text-secondary">PMR - Gold</div>
                </div>
                <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center text-secondary">
                   <User />
                </div>
             </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
             <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                {isMobileMenuOpen ? <X /> : <Menu />}
             </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
         <div className="md:hidden bg-white border-b border-gray-200 py-4 px-4 space-y-4 shadow-lg absolute w-full z-40">
            <button onClick={() => { setCurrentView('details'); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 font-display text-lg">Mes Voyages</button>
            <button onClick={() => { setCurrentView('checkin'); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 font-display text-lg">Check-in</button>
            <button onClick={() => { setCurrentView('agent'); setIsMobileMenuOpen(false); }} className="block w-full text-left py-2 font-display text-lg">Espace Agent</button>
         </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
         {renderView()}
      </main>

    </div>
  );
};

export default App;
