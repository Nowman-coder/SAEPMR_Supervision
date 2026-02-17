import React, { useState, useRef, useEffect } from 'react';
import FlexiCard from '../components/Card';
import FlexiButton from '../components/Button';
import { Camera, Check, Upload, Shield, QrCode, FileText, ChevronRight } from 'lucide-react';

const STEPS = [
  { id: 1, label: 'Identité', icon: <FileText size={20} /> },
  { id: 2, label: 'Selfie', icon: <Camera size={20} /> },
  { id: 3, label: 'Bagages', icon: <ChevronRight size={20} /> },
  { id: 4, label: 'Sécurité', icon: <Shield size={20} /> },
  { id: 5, label: 'QR Code', icon: <QrCode size={20} /> },
];

const CheckInFlow: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [photo, setPhoto] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(false);

  const nextStep = () => {
    if (currentStep < 5) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const startCamera = async () => {
    setCameraActive(true);
    setCameraError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error", err);
      setCameraError(true);
    }
  };

  const takePhoto = () => {
    // Stop camera stream if active
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    
    // In a real app, capture frame from video stream
    // For demo, just set a placeholder or stop stream
    setPhoto('https://picsum.photos/300/400');
    setCameraActive(false);
  };

  // Render Step Content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6 animate-fade-in">
             <div className="text-center mb-6">
               <h2 className="text-2xl font-bold text-text-primary">Vérification d'identité</h2>
               <p className="text-text-secondary mt-2">Nous devons valider votre document de voyage.</p>
             </div>
             
             <div className="border-2 border-dashed border-secondary bg-blue-50 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors">
                <Upload className="w-12 h-12 text-secondary mb-4" />
                <p className="text-secondary font-semibold">Glisser votre CNI/Passeport ici</p>
                <p className="text-sm text-text-disabled mt-2">ou cliquez pour parcourir</p>
             </div>

             <div className="grid grid-cols-2 gap-4">
               <div className="space-y-1">
                 <label className="text-xs text-text-secondary">Nom</label>
                 <input disabled value="Moreau" className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2 text-text-disabled" />
               </div>
               <div className="space-y-1">
                 <label className="text-xs text-text-secondary">Prénom</label>
                 <input disabled value="Alice" className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-2 text-text-disabled" />
               </div>
             </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-text-primary">Vérification faciale</h2>
              <p className="text-text-secondary mt-2">Assurez-vous d'être bien éclairé.</p>
            </div>

            <div className="relative w-full max-w-sm mx-auto aspect-[3/4] bg-black rounded-2xl overflow-hidden shadow-lg">
               {!photo ? (
                 <>
                   {cameraActive ? (
                     cameraError ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900 text-white p-6 text-center">
                           <Camera size={48} className="text-gray-500 mb-4" />
                           <p className="font-semibold text-lg mb-2">Caméra non disponible</p>
                           <p className="text-sm text-gray-400">L'accès est bloqué ou non supporté.<br/>Vous pouvez simuler la photo.</p>
                        </div>
                     ) : (
                       <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover transform scale-x-[-1]"></video>
                     )
                   ) : (
                     <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white">
                        <Camera size={48} />
                     </div>
                   )}
                   {/* Guide Overlay */}
                   {!cameraError && (
                     <div className="absolute inset-0 border-4 border-secondary/50 rounded-[50%] m-12 pointer-events-none"></div>
                   )}
                 </>
               ) : (
                 <img src={photo} alt="Selfie" className="w-full h-full object-cover" />
               )}
            </div>

            <div className="flex justify-center gap-4">
              {!photo ? (
                !cameraActive ? (
                  <FlexiButton onClick={startCamera}>Activer la caméra</FlexiButton>
                ) : (
                  <FlexiButton onClick={takePhoto}>
                    {cameraError ? 'Simuler photo' : 'Prendre une photo'}
                  </FlexiButton>
                )
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <div className="flex items-center gap-2 text-alert-success font-semibold bg-green-50 px-4 py-2 rounded-full">
                    <Check size={20} /> Identité vérifiée
                  </div>
                  <FlexiButton variant="text" onClick={() => setPhoto(null)}>Reprendre</FlexiButton>
                </div>
              )}
            </div>
          </div>
        );
      case 3: 
        return (
          <div className="space-y-6 animate-fade-in">
             <div className="text-center mb-6">
               <h2 className="text-2xl font-bold text-text-primary">Enregistrement Bagages</h2>
             </div>
             {/* Mocked Bag List */}
             <FlexiCard noPadding className="flex items-center p-4 gap-4">
                <div className="w-16 h-16 bg-gray-200 rounded-lg bg-cover bg-center" style={{backgroundImage: 'url(https://picsum.photos/100)'}}></div>
                <div className="flex-1">
                  <div className="font-semibold">Valise Cabine</div>
                  <div className="text-sm text-text-secondary">12 kg</div>
                </div>
                <FlexiButton variant="text" size="sm" className="text-alert-error">Supprimer</FlexiButton>
             </FlexiCard>
             
             <div className="border-2 border-dashed border-border-default rounded-xl p-6 text-center">
                <p className="text-text-secondary mb-4">Ajouter un autre bagage</p>
                <FlexiButton variant="secondary" size="sm">+ Ajouter</FlexiButton>
             </div>
          </div>
        );
      case 4:
         return (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center mb-6">
               <h2 className="text-2xl font-bold text-text-primary">Questions de sécurité</h2>
             </div>
             <div className="space-y-4">
                {['Vos bagages sont-ils toujours restés sous votre surveillance ?', 'Contiennent-ils des objets interdits (armes, explosifs) ?', 'Avez-vous accepté un colis d\'un inconnu ?'].map((q, i) => (
                  <label key={i} className="flex items-start gap-4 p-4 border border-border-default rounded-xl hover:bg-bg-hover cursor-pointer transition-colors">
                     <input type="checkbox" className="w-5 h-5 text-primary mt-1" defaultChecked />
                     <span className="text-text-primary">{q}</span>
                  </label>
                ))}
             </div>
          </div>
         );
      case 5:
        return (
          <div className="space-y-8 animate-fade-in text-center">
             <div className="mb-2">
               <h2 className="text-3xl font-bold text-primary mb-2">Check-in terminé !</h2>
               <p className="text-text-secondary">Vous êtes prêt à partir.</p>
             </div>

             <div className="bg-white border-2 border-dashed border-secondary rounded-2xl p-8 max-w-sm mx-auto shadow-lg">
                <div className="bg-white p-2 inline-block">
                  <QrCode size={180} className="text-text-primary" />
                </div>
                <div className="mt-4 font-mono font-bold text-lg text-text-primary">FLX-2025-0012</div>
                <p className="text-sm text-text-secondary mt-2">Scannez ce code à chaque étape</p>
             </div>
             
             <div className="flex flex-col gap-3">
                <FlexiButton variant="secondary">Télécharger le QR Code</FlexiButton>
             </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Stepper */}
      <FlexiCard className="mb-6 sticky top-24 z-10" noPadding>
        <div className="px-4 py-6 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[300px]">
            {STEPS.map((step, index) => {
              const isActive = step.id === currentStep;
              const isCompleted = step.id < currentStep;
              return (
                <div key={step.id} className="flex flex-col items-center relative flex-1">
                  {/* Connector Line */}
                  {index !== 0 && (
                     <div className={`absolute top-4 right-[50%] w-full h-[2px] -z-10 ${isCompleted || isActive ? 'bg-primary' : 'bg-gray-200'}`}></div>
                  )}
                  
                  <div 
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 z-10
                    ${isActive ? 'bg-primary text-white ring-4 ring-green-100 scale-110' : 
                      isCompleted ? 'bg-primary text-white' : 'bg-gray-200 text-gray-400'}`}
                  >
                    {isCompleted ? <Check size={14} /> : step.id}
                  </div>
                  <span className={`text-xs mt-2 font-medium ${isActive ? 'text-primary' : 'text-gray-400'}`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </FlexiCard>

      {/* Content */}
      <FlexiCard className="min-h-[400px]">
         {renderStepContent()}

         {/* Navigation Buttons (Hidden on Final Step) */}
         {currentStep < 5 && (
            <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
              <FlexiButton 
                variant="text" 
                onClick={prevStep} 
                disabled={currentStep === 1}
              >
                Retour
              </FlexiButton>
              <FlexiButton 
                onClick={nextStep}
                disabled={currentStep === 2 && !photo}
              >
                {currentStep === 4 ? 'Terminer' : 'Continuer'}
              </FlexiButton>
            </div>
         )}
      </FlexiCard>
    </div>
  );
};

export default CheckInFlow;
