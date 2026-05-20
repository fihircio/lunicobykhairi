/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AdminPage } from './admin';
import { 
  MapPin, 
  Instagram, 
  Mail, 
  X, 
  Star, 
  ChevronLeft,
  ChevronRight,
  Lock,
  Clock,
  ShieldCheck,
  Zap,
  Key,
  CreditCard,
  CheckCircle2,
  Share2,
  Box,
  Truck,
  UserCheck
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:4000';

type PublicState = {
  batch: {
    id: string;
    name: string;
    status: string;
    plannedUnits: number;
    reservedUnits: number;
    paidUnits: number;
    packedUnits: number;
    availableUnits: number;
    reservedPercent: number;
    priceMyr: number;
    opensAt: string;
    closesAt: string;
    nextOpensAt: string;
    pickupWindow: string;
  };
  allocation: {
    unitNumber: number;
    expiresAt: string;
    status: 'open' | 'nearly_full' | 'fully_booked';
  };
  ticker: string[];
};

const fallbackPublicState: PublicState = {
  batch: {
    id: '#007',
    name: 'Batch #007 Signature Tiramisù',
    status: 'packing',
    plannedUnits: 42,
    reservedUnits: 36,
    paidUnits: 31,
    packedUnits: 18,
    availableUnits: 6,
    reservedPercent: 86,
    priceMyr: 170,
    opensAt: '2026-05-07T00:00:00.000Z',
    closesAt: '2026-05-07T13:30:00.000Z',
    nextOpensAt: '2026-05-11T02:00:00.000Z',
    pickupWindow: '2026-05-07 17:00-19:00',
  },
  allocation: {
    unitNumber: 37,
    expiresAt: '2026-05-07T13:30:00.000Z',
    status: 'nearly_full',
  },
  ticker: [
    'ALLOCATION SECURED: 1 Box (#007)',
    '#007: 86% Reserved',
    'INTEGRITY RADIUS: 6 allocations under review',
    'PRIVATE COURIER: Next dispatch 2026-05-07 17:00-19:00',
  ],
};

const formatCurrency = (amount: number) => `RM ${amount.toFixed(2)}`;

const getSecondsUntil = (iso: string) => Math.max(0, Math.floor((new Date(iso).getTime() - Date.now()) / 1000));

const formatDuration = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((n) => n.toString().padStart(2, '0')).join(':');
};

// --- Components ---

const StatusBanner = ({ isUnlocked, isPurchased, publicState }: { isUnlocked: boolean; isPurchased: boolean; publicState: PublicState }) => {
  const publicTargetTime = publicState.allocation.status === 'fully_booked' ? publicState.batch.nextOpensAt : publicState.batch.closesAt;
  const targetTime = isPurchased ? publicState.batch.nextOpensAt : isUnlocked ? publicState.allocation.expiresAt : publicTargetTime;
  const [secondsLeft, setSecondsLeft] = useState(() => getSecondsUntil(targetTime));
  const [isGlitch, setIsGlitch] = useState(false);

  useEffect(() => {
    setSecondsLeft(getSecondsUntil(targetTime));
    const timer = setInterval(() => {
      setSecondsLeft(getSecondsUntil(targetTime));
    }, 1000);

    const glitchTimer = setInterval(() => {
      if (!isUnlocked && !isPurchased) {
        setIsGlitch(true);
        setTimeout(() => setIsGlitch(false), 2000);
      }
    }, Math.random() * 15000 + 45000);

    return () => {
      clearInterval(timer);
      clearInterval(glitchTimer);
    };
  }, [isUnlocked, isPurchased, targetTime]);

  const closedLabel = publicState.allocation.status === 'fully_booked'
    ? 'Current Status: Fully Booked'
    : `Current Status: ${publicState.batch.reservedPercent}% Reserved`;
  const publicDotClass = publicState.allocation.status === 'fully_booked'
    ? 'bg-red-500'
    : publicState.allocation.status === 'nearly_full'
      ? 'bg-yellow-500'
      : 'bg-green-500';

  return (
    <div className={`w-full bg-[#141414] border-b border-luxury-gold/20 py-2.5 px-8 flex justify-between items-center z-[60] transition-colors duration-100 ${isPurchased ? 'bg-luxury-gold/10' : isUnlocked ? 'bg-green-950/20' : isGlitch ? 'bg-red-950/20' : ''}`}>
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${isPurchased ? 'bg-luxury-gold' : isUnlocked ? 'bg-green-500' : isGlitch ? 'bg-yellow-500' : publicDotClass} animate-pulse`} />
        <span className="text-[10px] uppercase tracking-[0.3em] font-medium">
          {isPurchased ? 'MEMBER STATUS: ALLOCATION SECURED' : isUnlocked ? 'ACCESS GRANTED: MEMBER ALLOCATION OPEN' : isGlitch ? `${publicState.batch.availableUnits} SLOT${publicState.batch.availableUnits === 1 ? '' : 'S'} DETECTED` : closedLabel}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-[10px] uppercase tracking-[0.3em] text-luxury-gold">
          {isPurchased ? 'Next Batch Preparation:' : isUnlocked ? 'Allocation Expires In:' : publicState.allocation.status === 'fully_booked' ? 'Next Batch Opening in:' : 'Allocation Window Closes In:'}
        </span>
        <span className="text-xs font-mono tracking-widest text-luxury-cream">
          {formatDuration(secondsLeft)}
        </span>
      </div>
    </div>
  );
};

const ScrollingProductBanner = () => {
  const images = [
    "/images/box_cocoa.jpeg",
    "/images/presentation_box.jpeg",
    "/images/stacked_boxes.jpeg",
    "/images/unboxing_2.jpeg",
    "/images/box_cocoa.jpeg",
    "/images/presentation_box.jpeg",
    "/images/stacked_boxes.jpeg",
    "/images/unboxing_2.jpeg",
  ];

  return (
    <div className="w-full bg-black py-8 overflow-hidden border-y border-white/5 relative">
      <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-black to-transparent z-10" />
      <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-black to-transparent z-10" />
      
      <motion.div 
        animate={{ x: [0, -1000] }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="flex gap-8 whitespace-nowrap"
      >
        {images.map((src, i) => (
          <div key={i} className="w-72 h-48 shrink-0 overflow-hidden group border border-white/5">
            <img 
              src={src} 
              alt="L'Unico Product" 
              className="w-full h-full object-cover grayscale brightness-50 group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" 
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
};

const MemberDashboard = ({ memberName, publicState }: { memberName: string; publicState: PublicState }) => {
  const [referralKey, setReferralKey] = useState<string | null>(null);
  const [isForging, setIsForging] = useState(false);
  const [registryStanding, setRegistryStanding] = useState('Member');
  const [guestStatus, setGuestStatus] = useState<'none' | 'pending' | 'authenticated'>('none');

  const forgeKey = () => {
    setIsForging(true);
    setTimeout(() => {
      setReferralKey(`UNICO_DNSR_${Math.random().toString(36).substring(2, 5).toUpperCase()}_2026`);
      setIsForging(false);
      setGuestStatus('pending');
    }, 2000);
  };

  const simulateGuestEntry = () => {
    if (guestStatus === 'pending') {
      setGuestStatus('authenticated');
      setRegistryStanding("Founder's Circle");
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-12 md:p-20 flex flex-col justify-center">
      <div className="flex items-center gap-3 mb-8">
        <div className={`px-3 py-1 border transition-colors duration-1000 ${registryStanding === "Founder's Circle" ? 'bg-luxury-gold text-luxury-charcoal border-luxury-gold' : 'bg-luxury-gold/10 border-luxury-gold/30 text-luxury-gold'}`}>
          <span className="text-[9px] uppercase tracking-widest font-bold">{registryStanding} Status</span>
        </div>
        <span className="text-[10px] uppercase tracking-widest opacity-30 font-mono">ID: {memberName}</span>
      </div>

      <h1 className="text-5xl md:text-7xl font-serif leading-tight mb-12">
        Member <br /> <span className="italic text-luxury-gold">Registry Portal.</span>
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-4xl mb-12">
        <div className="space-y-8">
          <div className="bg-white/[0.02] border border-white/5 p-8">
            <h3 className="text-[11px] uppercase tracking-[0.4em] font-semibold text-white/80 border-b border-white/5 pb-4 mb-6">Registry Standing</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase tracking-widest opacity-40">Current Standing</span>
                <span className="text-xs font-serif italic text-luxury-gold">{registryStanding}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase tracking-widest opacity-40">Privilege</span>
                <span className="text-[9px] uppercase tracking-widest">{registryStanding === "Founder's Circle" ? 'Permanent Priority Allocation' : 'Standard Priority'}</span>
              </div>
            </div>
            {registryStanding === "Founder's Circle" && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 p-4 bg-luxury-gold/5 border border-luxury-gold/20 flex items-center gap-4">
                <Star size={16} className="text-luxury-gold" />
                <p className="text-[9px] uppercase tracking-widest leading-relaxed text-luxury-gold/80">Legacy Acknowledged. Your unit for the next private batch is pre-allocated.</p>
              </motion.div>
            )}
          </div>
          <div className="space-y-6">
            <h3 className="text-[11px] uppercase tracking-[0.4em] font-semibold text-white/80 border-b border-white/5 pb-4">Live Integrity Status</h3>
            <div className="space-y-8 relative pt-4">
              <div className="absolute left-[11px] top-6 bottom-6 w-[1px] bg-white/10" />
              {[
                { icon: <Clock size={14} />, label: "Batch Verification", status: "Completed", time: "14:22" },
                { icon: <Box size={14} />, label: "Atelier Climate-Lock", status: "Active", time: "Current" },
                { icon: <Truck size={14} />, label: "Thermal Dispatch", status: "Pending", time: "Est. 2h" },
              ].map((step, i) => (
                <div key={i} className={`flex items-center gap-6 relative z-10 ${i > 1 ? 'opacity-20' : ''}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${i <= 1 ? 'bg-luxury-gold border-luxury-gold text-luxury-charcoal' : 'bg-[#0F0F0F] border-white/10'}`}>
                    {step.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] uppercase tracking-widest font-bold">{step.label}</p>
                    <p className="text-[9px] uppercase tracking-widest opacity-40">{step.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white/[0.02] border border-white/5 p-8 relative overflow-hidden group flex flex-col">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Key size={48} /></div>
          <h3 className="text-[11px] uppercase tracking-[0.4em] font-semibold text-luxury-gold mb-4">The Referral Forge</h3>
          <p className="text-[10px] uppercase tracking-widest opacity-40 leading-relaxed mb-8">Extend your legacy. Invitation Keys are granted to those who maintain the integrity of the Registry.</p>
          {!referralKey ? (
            <button onClick={forgeKey} disabled={isForging} className="w-full py-4 border border-luxury-gold/50 hover:bg-luxury-gold hover:text-luxury-charcoal text-[10px] uppercase tracking-[0.4em] font-bold transition-all disabled:opacity-20">
              {isForging ? 'FORGING KEY...' : 'GENERATE INVITATION KEY'}
            </button>
          ) : (
            <div className="space-y-4 flex-1 flex flex-col">
              <div className="bg-black/40 border border-luxury-gold/20 p-4 text-center"><p className="text-xs font-mono tracking-widest text-luxury-gold">{referralKey}</p></div>
              <div className="flex-1 flex flex-col justify-center py-6 text-center">
                <p className="text-[9px] uppercase tracking-widest opacity-40 mb-2">Invitation Status</p>
                <div className="flex items-center justify-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${guestStatus === 'authenticated' ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`} />
                  <span className={`text-[10px] uppercase tracking-widest font-bold ${guestStatus === 'authenticated' ? 'text-green-500' : 'text-yellow-500'}`}>{guestStatus === 'authenticated' ? 'GUEST AUTHENTICATED' : 'WAITING FOR GUEST SYNC'}</span>
                </div>
                {guestStatus === 'pending' && <button onClick={simulateGuestEntry} className="mt-6 py-2 px-4 border border-white/10 hover:border-white/30 text-[8px] uppercase tracking-widest opacity-30 hover:opacity-100 transition-all">(Simulate Guest Entry)</button>}
              </div>
              <button onClick={() => { navigator.clipboard.writeText(referralKey); }} className="w-full py-3 flex items-center justify-center gap-2 text-[9px] uppercase tracking-widest opacity-40 hover:opacity-100 transition-all border-t border-white/5"><Share2 size={12} /> Copy Invitation Key</button>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-12 opacity-40">
        <h3 className="text-[10px] uppercase tracking-[0.4em] mb-4">{publicState.batch.id} Preview</h3>
        <ScrollingProductBanner />
      </div>
    </motion.div>
  );
};

const RegistryPortalModal = ({ isOpen, onClose, onUnlock }: { isOpen: boolean; onClose: () => void; onUnlock: (name: string) => void }) => {
  const [key, setKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setError(null);

    setTimeout(() => {
      if (key.trim().toUpperCase() === 'KHAIRI_007') {
        onUnlock('Member #007');
        onClose();
      } else {
        setError('Invalid Registry Key. Authorization Denied.');
        setIsVerifying(false);
      }
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/95 backdrop-blur-xl" />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative bg-[#0F0F0F] border border-luxury-gold/30 w-full max-w-sm p-10 shadow-2xl">
        <h4 className="text-sm font-serif italic text-luxury-gold mb-6">Security Clearance</h4>
        <form onSubmit={handleUnlock} className="space-y-6">
          <div className="border-b border-white/10 pb-2">
            <label className="text-[8px] uppercase tracking-widest opacity-40 block mb-2">Enter Registry Access Key</label>
            <input 
              type="text" 
              value={key} 
              onChange={(e) => setKey(e.target.value)} 
              className="w-full bg-transparent outline-none text-xl font-mono tracking-[0.2em] text-luxury-gold placeholder-white/5 uppercase"
              placeholder="XXXX_XXX"
              autoFocus
            />
          </div>
          {error && <p className="text-[9px] text-red-500 uppercase tracking-widest">{error}</p>}
          <button 
            type="submit" 
            disabled={isVerifying}
            className="w-full py-4 border border-luxury-gold hover:bg-luxury-gold hover:text-luxury-charcoal text-[10px] uppercase tracking-[0.4em] font-semibold transition-all duration-500 disabled:opacity-30"
          >
            {isVerifying ? 'VERIFYING...' : 'AUTHENTICATE'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const CheckoutModal = ({ isOpen, onClose, onComplete, publicState }: { isOpen: boolean; onClose: () => void; onComplete: () => void; publicState: PublicState }) => {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState({
    customerName: '',
    customerEmail: '',
    phone: '',
    postcode: '50480',
  });
  const [paymentError, setPaymentError] = useState<string | null>(null);
  
  const handleSecure = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setPaymentError(null);
    setStep(3);

    try {
      const response = await fetch(`${API_BASE_URL}/api/checkout/create-bill`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...paymentDetails,
          amountMyr: publicState.batch.priceMyr,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.hostedUrl) {
        throw new Error(result.error ?? 'Unable to create Billplz bill.');
      }

      window.location.href = result.hostedUrl;
    } catch (error) {
      setPaymentError(error instanceof Error ? error.message : 'Unable to start payment.');
      setStep(2);
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/95 backdrop-blur-xl" />
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className={`relative bg-[#0F0F0F] border border-luxury-gold/30 w-full shadow-2xl transition-all duration-500 ${step === 4 ? 'max-w-2xl' : 'max-w-md'} p-10`}
      >
        <button onClick={onClose} className="absolute right-6 top-6 text-white/30 hover:text-white"><X size={18} /></button>
        
        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h4 className="text-sm font-serif italic text-luxury-gold mb-8">Allocation Finalization</h4>
            <div className="space-y-6 mb-10">
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <span className="text-[10px] uppercase tracking-widest opacity-40">Item</span>
                <span className="text-sm">{publicState.batch.name}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <span className="text-[10px] uppercase tracking-widest opacity-40">Valuation</span>
                <span className="text-sm text-luxury-gold">{formatCurrency(publicState.batch.priceMyr)}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <span className="text-[10px] uppercase tracking-widest opacity-40">Courier</span>
                <span className="text-sm">Thermal-Secure Priority</span>
              </div>
            </div>
            <button 
              onClick={() => setStep(2)}
              className="w-full py-4 bg-luxury-gold text-luxury-charcoal text-[10px] uppercase tracking-[0.4em] font-bold hover:brightness-110 transition-all"
            >
              Continue to Payment
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h4 className="text-sm font-serif italic text-luxury-gold mb-8">Billplz Secure Redirect</h4>
            <form onSubmit={handleSecure} className="space-y-6">
              <div className="border-b border-white/10 pb-2">
                <label className="text-[8px] uppercase tracking-widest opacity-40 block mb-2">Recipient Name</label>
                <input 
                  type="text" required
                  className="w-full bg-transparent outline-none text-sm font-light tracking-[0.1em] text-white placeholder-white/5 uppercase"
                  placeholder="NAME FOR BILLPLZ RECEIPT"
                  value={paymentDetails.customerName}
                  onChange={(e) => setPaymentDetails({...paymentDetails, customerName: e.target.value})}
                />
              </div>
              <div className="border-b border-white/10 pb-2">
                <label className="text-[8px] uppercase tracking-widest opacity-40 block mb-2">Email</label>
                <input 
                  type="email" required
                  className="w-full bg-transparent outline-none text-sm font-light tracking-[0.1em] text-white placeholder-white/5"
                  placeholder="receipt@email.com"
                  value={paymentDetails.customerEmail}
                  onChange={(e) => setPaymentDetails({...paymentDetails, customerEmail: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-8">
                <div className="border-b border-white/10 pb-2">
                  <label className="text-[8px] uppercase tracking-widest opacity-40 block mb-2">Mobile</label>
                  <input type="tel" className="w-full bg-transparent outline-none text-sm font-mono tracking-widest text-white placeholder-white/5" placeholder="+6012..." value={paymentDetails.phone} onChange={(e) => setPaymentDetails({...paymentDetails, phone: e.target.value})} />
                </div>
                <div className="border-b border-white/10 pb-2">
                  <label className="text-[8px] uppercase tracking-widest opacity-40 block mb-2">Postcode</label>
                  <input type="text" required maxLength={5} className="w-full bg-transparent outline-none text-sm font-mono tracking-widest text-white placeholder-white/5" placeholder="50480" value={paymentDetails.postcode} onChange={(e) => setPaymentDetails({...paymentDetails, postcode: e.target.value})} />
                </div>
              </div>
              <p className="text-[9px] uppercase tracking-widest text-white/30 leading-relaxed">Card and FPX details are handled only by Billplz. L'Unico never stores payment credentials.</p>
              {paymentError && <p className="text-[9px] text-red-500 uppercase tracking-widest leading-relaxed">{paymentError}</p>}
              <button 
                type="submit"
                disabled={isProcessing}
                className="w-full py-4 border border-luxury-gold text-luxury-gold text-[10px] uppercase tracking-[0.4em] font-bold hover:bg-luxury-gold hover:text-luxury-charcoal transition-all mt-6"
              >
                {isProcessing ? 'CREATING BILLPLZ BILL...' : 'CONTINUE TO BILLPLZ'}
              </button>
            </form>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-12 text-center">
            <div className="relative w-20 h-20 mx-auto mb-10">
              <div className="absolute inset-0 border-2 border-luxury-gold/20 rounded-full" />
              <motion.div 
                animate={{ rotate: 360 }} 
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-t-2 border-luxury-gold rounded-full" 
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <ShieldCheck className="text-luxury-gold animate-pulse" size={24} />
              </div>
            </div>
            <h4 className="text-sm font-serif italic text-luxury-gold mb-4">Preparing Billplz Redirect</h4>
            <div className="space-y-2 opacity-30 font-mono text-[8px] uppercase tracking-[0.2em]">
              <p>Creating Pending Order...</p>
              <p>Requesting Billplz Hosted Payment URL...</p>
              <p>Callback Verification Required Before Allocation Is Secured.</p>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col md:flex-row gap-12">
            <div className="flex-1 space-y-8">
              <div className="flex items-center gap-4">
                <CheckCircle2 className="text-green-500" size={32} />
                <h4 className="text-2xl font-serif italic text-luxury-gold">Allocation Secured.</h4>
              </div>
              <p className="text-[10px] uppercase tracking-widest text-white/40 leading-relaxed">
                Chef Khairi has authorized your entry into {publicState.batch.id}. <br/>
                Your digital registry has been updated. A physical certificate <br/>
                is being prepared with our signature wax seal.
              </p>
              <div className="pt-6 border-t border-white/10">
                <button 
                  onClick={() => { onComplete(); onClose(); }}
                  className="py-4 px-10 bg-luxury-gold text-luxury-charcoal text-[10px] uppercase tracking-[0.4em] font-bold hover:brightness-110 transition-all"
                >
                  Enter Private Dashboard
                </button>
              </div>
            </div>
            
            <div className="w-full md:w-72 bg-white text-luxury-charcoal p-8 relative shadow-2xl texture-paper">
              <div className="text-center mb-8">
                <p className="text-xl font-serif tracking-[0.3em] font-bold">L'UNICO</p>
                <p className="text-[7px] uppercase tracking-widest font-bold opacity-60">Atelier de Tiramisù</p>
              </div>
              <div className="space-y-4 mb-12 border-y border-black/5 py-6">
                <div className="flex justify-between text-[8px] uppercase tracking-widest font-bold">
                  <span>Receipt No:</span>
                  <span>UNICO-9231</span>
                </div>
                <div className="flex justify-between text-[8px] uppercase tracking-widest font-bold">
                  <span>Date:</span>
                  <span>May 04, 2026</span>
                </div>
                <div className="flex justify-between text-[8px] uppercase tracking-widest font-bold">
                  <span>Member:</span>
                  <span>#007</span>
                </div>
              </div>
              <div className="space-y-3 mb-12">
                <div className="flex justify-between text-[9px] font-bold">
                  <span>{publicState.batch.id} Reserve</span>
                  <span>{formatCurrency(publicState.batch.priceMyr)}</span>
                </div>
                <div className="flex justify-between text-[7px] opacity-40 italic">
                  <span>Thermal-Secure Courier</span>
                  <span>Included</span>
                </div>
              </div>
              <div className="border-t border-black/10 pt-4 flex justify-between items-baseline">
                <span className="text-[9px] uppercase tracking-widest font-bold">Total</span>
                <span className="text-lg font-serif">{formatCurrency(publicState.batch.priceMyr)}</span>
              </div>
              <div className="absolute -bottom-2 right-4 opacity-10 rotate-12">
                <CheckCircle2 size={64} />
              </div>
              <div className="mt-8 text-center">
                <p className="text-[7px] uppercase tracking-widest font-bold opacity-30">Authentic Signature</p>
                <p className="font-script text-lg mt-1">Khairi</p>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

const WaitlistModal = ({ isOpen, onClose, publicState }: { isOpen: boolean; onClose: () => void; publicState: PublicState }) => {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [postcode, setPostcode] = useState('');
  const [requestType, setRequestType] = useState('private');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isOutOfRadius, setIsOutOfRadius] = useState(false);

  const VALID_CODES = ['KHAIRI_007', 'BUKIT_PRIVATE', 'VIP_ACCESS', 'UNICO_INNER'];
  const INTEGRITY_POSTCODES = ['50480', '50490', '60000', '59000', '59100', '59200'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const isInRadius = INTEGRITY_POSTCODES.some(p => postcode.startsWith(p.substring(0, 3)));
    if (!isInRadius && requestType !== 'press') {
      setIsOutOfRadius(true);
      setStep(2);
      return;
    }

    const code = referralCode.trim().toUpperCase();
    if (code) {
      if (VALID_CODES.includes(code)) {
        setStep(2);
      } else {
        setError('The provided registry key is un-authenticated.');
      }
    } else {
      setStep(2);
    }
  };
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/95 backdrop-blur-xl" />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="relative bg-[#0F0F0F] border border-luxury-gold/30 w-full max-w-sm p-10 shadow-2xl">
        <button onClick={onClose} className="absolute right-6 top-6 text-white/30 hover:text-white transition-colors"><X size={18} /></button>
        <div className="mb-10">
          <h4 className="text-sm font-serif italic text-luxury-gold mb-2">Private Allocation</h4>
          <p className="text-[10px] uppercase tracking-[0.2em] opacity-40">Priority Processing for {publicState.batch.id}</p>
        </div>
        <form className="space-y-6" onSubmit={handleSubmit}>
          {step === 1 ? (
            <>
              <div className="border-b border-white/10 pb-2">
                <label className="text-[8px] uppercase tracking-widest opacity-40 block mb-1">Your Identity</label>
                <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full bg-transparent outline-none text-sm font-light tracking-wide placeholder-white/5" placeholder="Full Name" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="border-b border-white/10 pb-2">
                  <label className="text-[8px] uppercase tracking-widest opacity-40 block mb-1">Postcode</label>
                  <input type="text" value={postcode} onChange={(e) => setPostcode(e.target.value)} required maxLength={5} className="w-full bg-transparent outline-none text-sm font-light tracking-wide placeholder-white/5" placeholder="50480" />
                </div>
                <div className="border-b border-white/10 pb-2">
                  <label className="text-[8px] uppercase tracking-widest opacity-40 block mb-1">Type</label>
                  <select value={requestType} onChange={(e) => setRequestType(e.target.value)} className="w-full bg-transparent outline-none text-sm font-light tracking-wide text-white/80 appearance-none cursor-pointer">
                    <option value="private" className="bg-[#141414]">Private Batch</option>
                    <option value="corporate" className="bg-[#141414]">Corporate</option>
                    <option value="press" className="bg-[#141414]">Press</option>
                    <option value="visit" className="bg-[#141414]">Atelier Visit</option>
                  </select>
                </div>
              </div>
              <div className="border-b border-white/10 pb-2">
                <div className="flex justify-between items-end mb-1"><label className="text-[8px] uppercase tracking-widest opacity-40 block">Registry Key</label>{error && <span className="text-[7px] text-red-500 uppercase tracking-tighter">{error}</span>}</div>
                <input type="text" value={referralCode} onChange={(e) => { setReferralCode(e.target.value); if (error) setError(null); }} className={`w-full bg-transparent outline-none text-sm font-light tracking-wide placeholder-white/5 transition-colors ${error ? 'text-red-400' : ''}`} placeholder="Referral Code (Optional)" />
              </div>
              <button type="submit" className="w-full py-4 border border-luxury-gold hover:bg-luxury-gold hover:text-luxury-charcoal text-[10px] uppercase tracking-[0.4em] font-semibold transition-all duration-500">Request Allocation</button>
            </>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-6">
              <div className="w-12 h-12 border border-luxury-gold rounded-full flex items-center justify-center mx-auto mb-6 text-luxury-gold">{isOutOfRadius ? <ShieldCheck size={20} className="text-red-500" /> : <Lock size={20} />}</div>
              {isOutOfRadius ? (
                <>
                  <p className="font-serif italic text-lg mb-4 text-red-400">Outside Integrity Radius.</p>
                  <p className="text-[10px] uppercase tracking-widest text-white/30 leading-relaxed">To preserve the structural density, we only deliver within 15km of the Atelier. <br/><br/> Your request is flagged for verification.</p>
                </>
              ) : requestType === 'visit' ? (
                <>
                  <p className="font-serif italic text-lg mb-4 text-luxury-gold">Atelier Climate-Lock.</p>
                  <p className="text-[10px] uppercase tracking-widest text-white/30 leading-relaxed">The Atelier is currently under climate-lock to preserve {publicState.batch.id}. No public entry permitted.</p>
                </>
              ) : (
                <>
                  <p className="font-serif italic text-lg mb-4 text-luxury-gold">Entry Logged.</p>
                  <div className="text-[10px] uppercase tracking-widest text-white/30 leading-relaxed space-y-4">
                    <p className="text-white/60 mb-2">Authenticated: {fullName}</p>
                    <p className="border-y border-white/5 py-4 italic">Your interest has been noted. We will transmit your Registry Access Key once identity is verified.</p>
                    <p className="pt-4 font-mono text-[8px] opacity-20">REGISTRY ID: UNICO-{Math.floor(Math.random()*10000)}-2026</p>
                  </div>
                </>
              )}
              <button onClick={onClose} className="mt-10 py-3 px-8 border border-white/10 text-[9px] uppercase tracking-widest opacity-40 hover:opacity-100 transition-all font-mono">CLOSE PORTAL</button>
            </motion.div>
          )}
        </form>
      </motion.div>
    </div>
  );
};

const InquiryModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [inquiryType, setInquiryType] = useState('corporate');
  const [contactName, setContactName] = useState('');
  const [contactMethod, setContactMethod] = useState('');
  const [message, setMessage] = useState('');
  const [isLogged, setIsLogged] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLogged(true);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/95 backdrop-blur-xl" />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="relative bg-[#0F0F0F] border border-luxury-gold/30 w-full max-w-md p-10 shadow-2xl">
        <button onClick={onClose} className="absolute right-6 top-6 text-white/30 hover:text-white transition-colors"><X size={18} /></button>
        <div className="mb-10">
          <h4 className="text-sm font-serif italic text-luxury-gold mb-2">Atelier Correspondence</h4>
          <p className="text-[10px] uppercase tracking-[0.2em] opacity-40">Private requests, press notes, and corporate allocations.</p>
        </div>

        {!isLogged ? (
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="border-b border-white/10 pb-2">
              <label className="text-[8px] uppercase tracking-widest opacity-40 block mb-1">Request Type</label>
              <select value={inquiryType} onChange={(e) => setInquiryType(e.target.value)} className="w-full bg-transparent outline-none text-sm font-light tracking-wide text-white/80 appearance-none cursor-pointer">
                <option value="corporate" className="bg-[#141414]">Corporate Allocation</option>
                <option value="press" className="bg-[#141414]">Press Correspondence</option>
                <option value="private" className="bg-[#141414]">Private Concierge</option>
                <option value="event" className="bg-[#141414]">Event Table</option>
              </select>
            </div>
            <div className="border-b border-white/10 pb-2">
              <label className="text-[8px] uppercase tracking-widest opacity-40 block mb-1">Identity</label>
              <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} required className="w-full bg-transparent outline-none text-sm font-light tracking-wide placeholder-white/5" placeholder="Name / Organization" />
            </div>
            <div className="border-b border-white/10 pb-2">
              <label className="text-[8px] uppercase tracking-widest opacity-40 block mb-1">Return Channel</label>
              <input type="text" value={contactMethod} onChange={(e) => setContactMethod(e.target.value)} required className="w-full bg-transparent outline-none text-sm font-light tracking-wide placeholder-white/5" placeholder="Email or WhatsApp" />
            </div>
            <div className="border-b border-white/10 pb-2">
              <label className="text-[8px] uppercase tracking-widest opacity-40 block mb-1">Note</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="w-full bg-transparent outline-none text-sm font-light tracking-wide placeholder-white/5 resize-none" placeholder="Desired date, quantity, or context" />
            </div>
            <button type="submit" className="w-full py-4 border border-luxury-gold hover:bg-luxury-gold hover:text-luxury-charcoal text-[10px] uppercase tracking-[0.4em] font-semibold transition-all duration-500">Log Correspondence</button>
          </form>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-8">
            <div className="w-12 h-12 border border-luxury-gold rounded-full flex items-center justify-center mx-auto mb-6 text-luxury-gold"><Mail size={20} /></div>
            <p className="font-serif italic text-lg mb-4 text-luxury-gold">Correspondence Logged.</p>
            <p className="text-[10px] uppercase tracking-widest text-white/30 leading-relaxed">The Atelier Concierge will review this request under the {inquiryType} protocol.</p>
            <button onClick={onClose} className="mt-10 py-3 px-8 border border-white/10 text-[9px] uppercase tracking-widest opacity-40 hover:opacity-100 transition-all font-mono">CLOSE PORTAL</button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

const ScarcityTicker = ({ messages }: { messages: string[] }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex(prev => (prev + 1) % Math.max(messages.length, 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [messages.length]);

  const activeMessage = messages[index % Math.max(messages.length, 1)] ?? 'REGISTRY CHECK: Live allocation feed pending';

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-md py-2 border-t border-white/5 z-50 text-center">
      <AnimatePresence mode="wait">
        <motion.p 
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 0.4, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-[8px] uppercase tracking-[0.4em] font-light"
        >
          {activeMessage}
        </motion.p>
      </AnimatePresence>
    </div>
  );
};

const PaymentReturn = () => {
  const [status, setStatus] = useState<'checking' | 'paid' | 'pending' | 'missing'>('checking');
  const params = new URLSearchParams(window.location.search);
  const orderId = params.get('order_id');
  const billId = params.get('bill_id') ?? params.get('billplz[id]');

  useEffect(() => {
    const query = new URLSearchParams();
    if (orderId) query.set('order_id', orderId);
    if (billId) query.set('bill_id', billId);

    if (!query.toString()) {
      setStatus('missing');
      return;
    }

    fetch(`${API_BASE_URL}/api/checkout/status?${query.toString()}`)
      .then((response) => {
        if (!response.ok) throw new Error('Order status unavailable.');
        return response.json();
      })
      .then((data) => setStatus(data.paid ? 'paid' : 'pending'))
      .catch(() => setStatus('pending'));
  }, [billId, orderId]);

  return (
    <div className="min-h-screen bg-luxury-charcoal text-luxury-cream flex items-center justify-center p-6">
      <div className="grain-overlay fixed inset-0" />
      <div className="relative w-full max-w-lg border border-luxury-gold/30 bg-[#0F0F0F] p-10 text-center">
        <div className={`w-14 h-14 border rounded-full flex items-center justify-center mx-auto mb-8 ${status === 'paid' ? 'border-green-500 text-green-500' : 'border-luxury-gold text-luxury-gold'}`}>
          {status === 'paid' ? <CheckCircle2 size={24} /> : <Clock size={24} />}
        </div>
        <h1 className="text-3xl font-serif italic text-luxury-gold mb-4">
          {status === 'paid' ? 'Allocation Secured.' : status === 'checking' ? 'Verifying Allocation.' : 'Payment Pending.'}
        </h1>
        <p className="text-[10px] uppercase tracking-widest text-white/40 leading-relaxed">
          {status === 'paid'
            ? 'Billplz callback has confirmed payment. Your registry allocation is secured.'
            : 'We are waiting for the verified Billplz callback before marking this allocation as paid.'}
        </p>
        <div className="mt-8 border-y border-white/5 py-4 text-[9px] uppercase tracking-widest text-white/30 space-y-2">
          <p>Order: {orderId ?? 'Unavailable'}</p>
          <p>Billplz: {billId ?? 'Awaiting redirect data'}</p>
        </div>
        <button onClick={() => { window.location.href = '/'; }} className="mt-8 py-4 px-8 border border-luxury-gold text-[10px] uppercase tracking-[0.4em] font-semibold text-luxury-gold hover:bg-luxury-gold hover:text-luxury-charcoal transition-all">
          Return to Registry
        </button>
      </div>
    </div>
  );
};

export default function App() {
  if (window.location.pathname === '/admin') {
    return <AdminPage />;
  }

  if (window.location.pathname === '/payment/return') {
    return <PaymentReturn />;
  }

  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [isPortalOpen, setIsPortalOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isPurchased, setIsPurchased] = useState(false);
  const [memberName, setMemberName] = useState('');
  const [publicState, setPublicState] = useState<PublicState>(fallbackPublicState);

  useEffect(() => {
    let isMounted = true;

    fetch(`${API_BASE_URL}/api/public/state`)
      .then((response) => {
        if (!response.ok) throw new Error(`Public state returned ${response.status}`);
        return response.json() as Promise<PublicState>;
      })
      .then((nextState) => {
        if (isMounted) setPublicState(nextState);
      })
      .catch(() => {
        if (isMounted) setPublicState(fallbackPublicState);
      });

    const interval = window.setInterval(() => {
      fetch(`${API_BASE_URL}/api/public/state`)
        .then((response) => response.ok ? response.json() as Promise<PublicState> : Promise.reject())
        .then((nextState) => {
          if (isMounted) setPublicState(nextState);
        })
        .catch(() => undefined);
    }, 30000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-luxury-charcoal text-luxury-cream overflow-hidden">
      <div className="fixed inset-0 grain-overlay z-[100]" />
      <StatusBanner isUnlocked={isUnlocked} isPurchased={isPurchased} publicState={publicState} />

      <div className="flex h-[calc(100vh-42px)]">
        <div className="w-20 hidden md:flex sidebar-rail flex-col justify-between py-12 items-center shrink-0 z-50">
          <div className="text-2xl font-serif italic text-luxury-gold">L'U</div>
          <div className="flex flex-col gap-16 rotate-180 mb-12" style={{ writingMode: 'vertical-rl' }}>
            <a href="#" className="text-[10px] uppercase tracking-[0.5em] opacity-30 hover:opacity-100 transition-opacity">Instagram</a>
            <button onClick={() => setIsInquiryOpen(true)} className="text-[10px] uppercase tracking-[0.5em] opacity-30 hover:opacity-100 transition-opacity cursor-pointer text-left">Inquiries</button>
            <a href="#philosophy" className="text-[10px] uppercase tracking-[0.5em] opacity-30 hover:opacity-100 transition-opacity">Philosophy</a>
            <a href="#atelier" className="text-[10px] uppercase tracking-[0.5em] opacity-100 border-l border-luxury-gold pr-2">Home</a>
          </div>
          <button onClick={() => setIsPortalOpen(true)} className="text-luxury-gold opacity-30 hover:opacity-100 transition-all"><Key size={16} /></button>
        </div>

        <main className="flex-1 overflow-y-auto no-scrollbar relative z-10">
          <div className="flex flex-col md:flex-row min-h-[600px] border-b border-white/5">
            <div className="md:w-1/2 flex flex-col justify-center">
              {isPurchased ? (
                <MemberDashboard memberName={memberName} publicState={publicState} />
              ) : (
                <div className="p-12 md:p-20">
                  <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
                    <h2 className="text-[10px] uppercase tracking-[0.6em] text-luxury-gold mb-8">{isUnlocked ? `Welcome, ${memberName}` : 'The Private Reserve'}</h2>
                    <h1 className="text-6xl md:text-8xl font-serif leading-[0.95] mb-10 tracking-tighter">
                      {isUnlocked ? <>Your Allocation <br/><span className="italic text-luxury-gold">is Ready.</span></> : <>The Batch is <br/><span className="italic">Limited.</span><br/>The Craft is <br/><span className="italic text-luxury-gold">Absolute.</span></>}
                    </h1>
                    <p className="text-sm opacity-50 leading-relaxed max-w-sm font-light mb-8">
                      {isUnlocked ? 'Your identity has been verified against our Registry. Finalize your allocation before it is released to the next member.' : `Chef Khairi’s 42-hour slow craft process. Single-Origin Madagascar Vanilla. No stabilizers. Only ${publicState.batch.plannedUnits} boxes in this batch.`}
                    </p>
                    <div className="flex flex-col items-start gap-4 mb-2">
                       <p className="text-[10px] uppercase tracking-[0.3em] text-luxury-gold font-medium">{isUnlocked ? `Reserved Unit: Unit ${publicState.allocation.unitNumber}/${publicState.batch.plannedUnits} (${publicState.batch.id})` : `Currently Allocating: ${publicState.batch.id} | Status: ${publicState.batch.reservedPercent}% Reserved`}</p>
                    </div>
                    <button onClick={() => isUnlocked ? setIsCheckoutOpen(true) : setIsWaitlistOpen(true)} className={`group relative px-10 py-6 border border-luxury-gold ${isUnlocked ? 'bg-luxury-gold text-luxury-charcoal' : 'hover:bg-luxury-gold hover:text-luxury-charcoal'} transition-all duration-500`}>
                      <span className="text-[11px] uppercase tracking-[0.5em] font-semibold">{isUnlocked ? 'Finalize Allocation' : 'Request Access'}</span>
                      <div className="absolute -bottom-3 -right-3 text-[8px] opacity-30 font-mono">{formatCurrency(publicState.batch.priceMyr)} / ALLOCATION</div>
                    </button>
                  </motion.div>
                </div>
              )}
            </div>
            <div className="md:w-1/2 relative bg-black/20 border-l border-white/5 overflow-hidden min-h-[400px]">
              <div className="absolute inset-0 bg-black/40 z-10" />
              <img src="/images/unboxing_1.jpeg" alt="L'Unico" className="w-full h-full object-cover grayscale brightness-[0.6] hover:grayscale-0 transition-all duration-[2s]" />
              <div className="absolute inset-x-12 bottom-12 z-20 flex items-center justify-between border-t border-white/20 pt-6">
                <span className="text-[10px] uppercase tracking-[0.4em] opacity-60 italic font-serif">Atelier Secret</span>
                <span className="text-[10px] uppercase tracking-[0.4em] opacity-40">Edition 1.0</span>
              </div>
            </div>
          </div>

          {!isPurchased && <ScrollingProductBanner />}

          <div id="philosophy"><div className="grid grid-cols-1 md:grid-cols-2 gap-12 p-12 border-b border-white/5 bg-black/10">{[{text: "The Madagascar Vanilla bean density is unlike anything I've experienced.", author: "Private Concierge, KL"}, {text: "The Ethiopian Espresso soak provides a structural bite that demands silence.", author: "Michelin Guide Reviewer"}].map((review, i) => (<div key={i} className={i === 0 ? "border-r border-white/5 pr-12" : ""}><h3 className="text-[10px] uppercase tracking-[0.4em] text-white/40 mb-4">Review {i + 1}</h3><p className="text-xl font-serif italic mb-4 leading-relaxed">"{review.text}"</p><span className="text-[9px] uppercase tracking-[0.2em] opacity-40">— {review.author}</span></div>))}</div></div>

          <div className="py-24 border-b border-white/5 bg-black/5"><div className="container mx-auto px-12"><div className="grid md:grid-cols-2 gap-20 items-center"><div className="relative aspect-square overflow-hidden group"><img src="/images/espresso_beans.jpeg" className="w-full h-full object-cover grayscale brightness-50 group-hover:scale-110 transition-transform duration-[3s]" /><div className="absolute inset-0 bg-luxury-gold/5 mix-blend-overlay" /></div><div className="space-y-8"><h2 className="text-[10px] uppercase tracking-[0.5em] text-luxury-gold">The Madagascar Factor</h2><h3 className="text-4xl md:text-5xl font-serif leading-tight">Hand-Scraped <span className="italic">Vanilla.</span></h3><p className="text-white/40 font-light leading-relaxed">We refuse to use standard extract. Chef Khairi sources single-origin Madagascar Bourbon vanilla beans, hand-scraped and infused over 42 hours into our signature mascarpone.</p><p className="text-white/40 font-light leading-relaxed">The bitter counterpoint is provided by a triple-shot soak of Ethiopian Yirgacheffe espresso.</p><div className="flex items-center gap-4 pt-4"><Zap size={16} className="text-luxury-gold opacity-50" /><span className="text-[9px] uppercase tracking-[0.3em] opacity-60">No stabilizers. No compromises.</span></div></div></div></div></div>

          <div id="atelier-tour" className="grid grid-cols-1 md:grid-cols-2 h-[450px] border-b border-white/5"><div className="relative overflow-hidden group"><img src="/images/chef_cooking.jpeg" className="w-full h-full object-cover grayscale brightness-50 transition-transform duration-[4s] group-hover:scale-110"/><div className="absolute inset-0 bg-black/40" /><div className="absolute inset-x-8 bottom-8 z-10"><h4 className="text-[10px] uppercase tracking-[0.4em] text-luxury-gold mb-2">The Scale</h4><p className="text-xs font-serif italic text-white/50">Precision to the milligram. Chef Khairi personally authenticates every batch.</p></div></div><div className="relative overflow-hidden group border-l border-white/5"><img src="/images/artisanal_soaking.jpeg" className="w-full h-full object-cover grayscale brightness-50 transition-transform duration-[4s] group-hover:scale-110"/><div className="absolute inset-0 bg-black/40" /><div className="absolute inset-x-8 bottom-8 z-10"><h4 className="text-[10px] uppercase tracking-[0.4em] text-luxury-gold mb-2">The Soaking</h4><p className="text-xs font-serif italic text-white/50">42-hour infusion window. The biscuits demand patience.</p></div></div></div>

          <section className="py-24 md:py-32 bg-black/20 border-b border-white/5"><div className="container mx-auto px-6"><div className="grid md:grid-cols-2 gap-24 items-center"><div className="space-y-8 max-w-md"><h2 className="text-[10px] uppercase tracking-[0.5em] text-luxury-gold">The Proof of Origin</h2><h3 className="text-4xl md:text-5xl font-serif leading-tight">The Registry of <span className="italic">Excellence.</span></h3><p className="text-white/50 font-light leading-relaxed">Every allocation of L’Unico Tiramisù is accompanied by a hand-signed Certificate of Authenticity, sealed with our signature black wax.</p><p className="text-white/50 font-light leading-relaxed">Each document verifies the exact batch number, the vanilla bean origin, and the individual unit allocated to your identity.</p></div><div className="relative pt-12 pb-12 flex justify-center"><motion.div initial={{ opacity: 0, rotateY: -15, x: 20 }} whileInView={{ opacity: 1, rotateY: 0, x: 0 }} transition={{ duration: 1.2 }} className="texture-paper w-full max-w-sm aspect-[4/5] shadow-2xl p-12 text-luxury-charcoal relative flex flex-col items-center text-center overflow-hidden"><motion.p className="text-3xl font-serif tracking-[0.2em] font-bold mb-1">L'UNICO</motion.p><p className="text-[8px] uppercase tracking-widest font-semibold mb-6 opacity-60">Atelier de Tiramisù • KL</p><div className="w-24 h-px bg-luxury-charcoal/10 mb-8" /><p className="text-[9px] leading-relaxed mb-6 font-medium"> hand-signed Certificate of Authenticity. Handcrafted in our private atelier.</p><div className="space-y-3 w-full text-left inline-block max-w-[200px] mb-16"><div className="flex justify-between items-baseline border-b border-luxury-charcoal/5 pb-1"><span className="text-[8px] uppercase tracking-widest opacity-60">Batch:</span><span className="font-script text-lg">{publicState.batch.id}</span></div><div className="flex justify-between items-baseline border-b border-luxury-charcoal/5 pb-1"><span className="text-[8px] uppercase tracking-widest opacity-60">Vanilla:</span><span className="font-script text-sm">Madagascar</span></div></div><div className="mt-auto flex flex-col items-center"><span className="font-script text-xl mb-1">Khairi</span><div className="h-px w-24 bg-luxury-charcoal opacity-20 mb-2" /><span className="text-[8px] uppercase tracking-[0.2em] font-bold">Chef Khairi</span></div><div className="absolute bottom-10 left-10 w-14 h-14 rounded-full wax-seal flex items-center justify-center border border-white/5 shadow-lg"><span className="text-xl font-serif text-white/40">L</span></div><div className="absolute -bottom-24 -left-12 -right-12 h-48 bg-[#0F0F0F] rotate-6 shadow-2xl z-20" /></motion.div></div></div></div></section>

          <div id="atelier" className="grid grid-cols-1 md:grid-cols-3 min-h-[300px]"><div className="p-12 border-r border-white/5 flex flex-col justify-center gap-6"><Clock size={20} className="text-luxury-gold opacity-50" /><h3 className="text-[10px] uppercase tracking-[0.3em] font-semibold text-white/80">The 42-Hour Batch</h3><p className="text-xs text-white/30 leading-relaxed">Batches are released every Monday. Inner Circle priority.</p></div><div className="p-12 border-r border-white/5 flex flex-col justify-center gap-6"><MapPin size={20} className="text-luxury-gold opacity-50" /><h3 className="text-[10px] uppercase tracking-[0.3em] font-semibold text-white/80">The Integrity Zone</h3><p className="text-xs text-white/30 leading-relaxed">Bukit Damansara & Bangsar.</p></div><div className="p-12 bg-[#1f1f1f] flex flex-col items-center justify-center gap-4 text-center"><p className="text-[10px] uppercase tracking-[0.2em] text-luxury-gold mb-2">Reserved Selection Only</p><button onClick={() => setIsInquiryOpen(true)} className="text-[11px] uppercase tracking-widest font-bold underline underline-offset-8 decoration-luxury-gold/40">Inquire Portal</button><button onClick={() => setIsPortalOpen(true)} className="mt-4 text-[9px] uppercase tracking-widest opacity-20 hover:opacity-50 transition-opacity">Member Registry Check</button></div></div>
        </main>
      </div>

      <ScarcityTicker messages={publicState.ticker} />

      <AnimatePresence>
        {isWaitlistOpen && <WaitlistModal isOpen={true} onClose={() => setIsWaitlistOpen(false)} publicState={publicState} />}
        {isInquiryOpen && <InquiryModal isOpen={true} onClose={() => setIsInquiryOpen(false)} />}
        {isPortalOpen && <RegistryPortalModal isOpen={true} onClose={() => setIsPortalOpen(false)} onUnlock={(name) => { setIsUnlocked(true); setMemberName(name); }} />}
        {isCheckoutOpen && <CheckoutModal isOpen={true} onClose={() => setIsCheckoutOpen(false)} onComplete={() => setIsPurchased(true)} publicState={publicState} />}
      </AnimatePresence>
    </div>
  );
}
