import React from 'react';
import FlexiCard from '../components/Card';
import Timeline from '../components/Timeline';
import StatusBadge from '../components/StatusBadge';
import FlexiButton from '../components/Button';
import { Trip } from '../types';
import { Map, QrCode, Download, MessageCircle, Phone } from 'lucide-react';

interface TripDetailsProps {
  trip: Trip;
}

const TripDetails: React.FC<TripDetailsProps> = ({ trip }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
      {/* Left Column: Details */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        
        {/* Header Section */}
        <FlexiCard>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-text-primary mb-2">{trip.title}</h1>
              <div className="flex items-center gap-2 text-text-secondary">
                <span className="text-sm">{trip.dateRange}</span>
                <span className="text-xs px-2 py-0.5 bg-gray-100 rounded text-gray-500 font-mono">
                  {trip.ref}
                </span>
              </div>
            </div>
            <StatusBadge status={trip.status} />
          </div>
        </FlexiCard>

        {/* Timeline Section */}
        <FlexiCard>
          <h2 className="text-xl font-bold text-text-primary mb-6">Votre Itinéraire</h2>
          <Timeline steps={trip.steps} />
        </FlexiCard>

        {/* Baggage Section */}
        <div>
          <h3 className="text-lg font-bold text-text-primary mb-4">Bagages Enregistrés</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             {[1, 2].map((i) => (
                <FlexiCard key={i} className="flex items-center gap-4" noPadding>
                  <div className="p-4 flex items-center gap-4 w-full">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0 bg-cover bg-center" style={{ backgroundImage: `url(https://picsum.photos/100/100?random=${i})`}}></div>
                    <div>
                      <div className="font-semibold text-text-primary">Valise Soute</div>
                      <div className="text-sm text-text-secondary">23 kg</div>
                      <div className="flex items-center gap-1 text-xs text-secondary mt-1">
                        <QrCode size={12} />
                        <span>BAG-00{i}</span>
                      </div>
                    </div>
                  </div>
                </FlexiCard>
             ))}
          </div>
        </div>
      </div>

      {/* Right Column: Map & Actions */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        
        {/* Map Card */}
        <div className="rounded-2xl border-4 border-secondary shadow-map overflow-hidden h-80 relative bg-gray-100">
           {/* Mock Map */}
           <div className="absolute inset-0 bg-blue-50 flex items-center justify-center">
              <Map className="text-secondary opacity-50 w-12 h-12 mb-2" />
           </div>
           <div className="absolute bottom-4 left-4 bg-white px-4 py-2 rounded-xl shadow-md text-sm font-semibold text-text-primary">
              Suivi en temps réel
           </div>
        </div>

        {/* Documents & Actions */}
        <FlexiCard>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Documents</h3>
            <QrCode className="text-primary w-6 h-6" />
          </div>
          
          <div className="flex flex-col gap-3">
             <FlexiButton variant="secondary" fullWidth className="justify-center">
                <Download className="w-4 h-4 mr-2" /> Télécharger le billet
             </FlexiButton>
             <FlexiButton variant="secondary" fullWidth className="justify-center">
                <Download className="w-4 h-4 mr-2" /> Récapitulatif Voyage
             </FlexiButton>
          </div>
        </FlexiCard>

        <FlexiCard className="bg-gradient-to-br from-white to-green-50">
           <h3 className="text-lg font-bold mb-4">Besoin d'aide ?</h3>
           <div className="flex gap-3">
              <FlexiButton size="sm" fullWidth className="justify-center">
                 <MessageCircle className="w-4 h-4 mr-2" /> Chat
              </FlexiButton>
              <FlexiButton size="sm" variant="text" fullWidth className="justify-center bg-white border border-gray-200">
                 <Phone className="w-4 h-4 mr-2" /> Appeler
              </FlexiButton>
           </div>
        </FlexiCard>
      </div>
    </div>
  );
};

export default TripDetails;
