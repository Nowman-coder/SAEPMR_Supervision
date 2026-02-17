import { Trip, Mission } from './flexiTypes';

export const MOCK_TRIP: Trip = {
  id: 'T-1234',
  ref: 'FLX-2025-001234',
  title: 'Paris → Grenoble',
  dateRange: '12 Oct 2025',
  status: 'in-progress',
  steps: [
    {
      id: 's1',
      mode: 'car',
      from: 'Domicile (Paris 15)',
      to: 'Gare de Lyon',
      departureTime: '08:00',
      arrivalTime: '08:45',
      status: 'completed',
      agent: { id: 'a1', name: 'Jean Dupont' },
      notifications: [
        { id: 'n1', type: 'success', message: 'Étape terminée', timestamp: '08:45', isRead: true }
      ]
    },
    {
      id: 's2',
      mode: 'train',
      from: 'Gare de Lyon',
      to: 'Lyon Part-Dieu',
      departureTime: '09:00',
      arrivalTime: '11:00',
      status: 'in-progress',
      agent: { id: 'a2', name: 'Sophie Martin', phone: '+33 6 12 34 56 78' },
      notifications: [
        { id: 'n2', type: 'info', message: 'Agent Sophie assigné', timestamp: '08:30', isRead: true },
        { id: 'n3', type: 'info', message: 'Agent en route vers le point de RDV', timestamp: '08:50', isRead: false },
        { id: 'n4', type: 'success', message: 'Prise en charge confirmée', timestamp: '08:55', isRead: false }
      ]
    },
    {
      id: 's3',
      mode: 'train',
      from: 'Lyon Part-Dieu',
      to: 'Grenoble',
      departureTime: '11:30',
      arrivalTime: '12:45',
      status: 'pending'
    },
    {
      id: 's4',
      mode: 'car',
      from: 'Grenoble Gare',
      to: 'Centre Ville',
      departureTime: '13:00',
      arrivalTime: '13:20',
      status: 'pending'
    }
  ]
};

export const MOCK_MISSIONS: Mission[] = [
  {
    id: 'm1',
    tripId: 'T-987',
    passengerName: 'Alice Moreau',
    baggageCount: 2,
    needs: ['Wheelchair', 'Sign Language'],
    step: {
      id: 's_m1',
      mode: 'train',
      from: 'Paris Montparnasse',
      to: 'Bordeaux St Jean',
      departureTime: '14:00',
      arrivalTime: '16:04',
      status: 'assigned'
    },
    baggages: [
      { id: 'b1', type: 'Valise Soute', weight: '23kg', ref: 'BAG-001', status: 'pending' },
      { id: 'b2', type: 'Valise Cabine', weight: '10kg', ref: 'BAG-002', status: 'pending' }
    ]
  },
  {
    id: 'm2',
    tripId: 'T-1234',
    passengerName: 'Marc Dubois',
    passengerPhone: '06 98 76 54 32',
    baggageCount: 1,
    needs: ['Blind Assistance'],
    step: {
      id: 's2',
      mode: 'train',
      from: 'Gare de Lyon',
      to: 'Lyon Part-Dieu',
      departureTime: '09:00',
      arrivalTime: '11:00',
      status: 'in-progress',
      agent: { id: 'a2', name: 'Me (Sophie)' }
    },
    baggages: [
      { id: 'b3', type: 'Valise Soute', weight: '18kg', ref: 'BAG-003', status: 'pending' }
    ]
  },
  {
    id: 'm3',
    tripId: 'T-555',
    passengerName: 'Lucie Bernard',
    baggageCount: 3,
    needs: ['Wheelchair'],
    step: {
      id: 's_m3',
      mode: 'plane',
      from: 'CDG T2E',
      to: 'JFK',
      departureTime: '10:00',
      arrivalTime: '12:00', // Timezone ignored for mock
      status: 'completed'
    },
    baggages: []
  }
];
