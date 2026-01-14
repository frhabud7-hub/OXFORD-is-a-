
import React, { useState } from 'react';
import { User, PaymentRequest, SiteConfig, PaymentGateway } from '../types';

interface BillingModalProps {
  user: User;
  config: SiteConfig;
  onClose: () => void;
  onSubmitRequest: (req: Omit<PaymentRequest, 'id' | 'status' | 'timestamp'>) => void;
}

export const BillingModal: React.FC<BillingModalProps> = ({ user, config, onClose, onSubmitRequest }) => {
  const [step, setStep] = useState<'plans' | 'gateway-selection' | 'payment'>('plans');
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway | null>(null);
  const [receiptBase64, setReceiptBase64] = useState<string | null>(null);

  const plans = [
    { id: '1', points: 50, price: 50 * config.coinPrice, color: 'from-blue-600/20 to-indigo-600/20' },
    { id: '2', points: 300, price: 300 * config.coinPrice, color: 'from-indigo-600/20 to-purple-600/20', popular: true },
    { id: '3', points: 1000, price: 1000 * config.coinPrice, color: 'from-purple-600/20 to-pink-600/20' },
  ];

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setReceiptBase64(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleFinalSubmit = () => {
    if (!receiptBase64) return alert('يرجى إرفاق صورة إيصال التحويل أولاً');
    if (!selectedGateway) return;
    onSubmitRequest({
      userId: user.id,
      userName: user.name,
      amount: selectedPlan.price,
      coins: selectedPlan.points,
      receiptImage: receiptBase64,
      gatewayName: selectedGateway.name
    });
    onClose();
  };

  if (step === 'gateway-selection') {
    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" onClick={onClose}></div>
        <div className="relative w-full max-w-lg glass border-indigo-500/20 rounded-[40px] p-8 shadow-2xl">
          <button onClick={() => setStep('plans')} className="absolute top-6 right-6 text-slate-500">← رجوع</button>
          <h2 className="text-2xl font-black text-center mb-8">اختر وسيلة الدفع</h2>
          <div className="space-y-4 max-h-[400px] overflow-y-auto no-scrollbar pr-1">
            {config.paymentGateways.filter(g => g.active).map(g => (
              <button 
                key={g.id} 
                onClick={() => { setSelectedGateway(g); setStep('payment'); }}
                className="w-full p-6 bg-white/5 border border-white/10 rounded-3xl flex justify-between items-center hover:bg-indigo-600/10 hover:border-indigo-500/50 transition group"
              >
                <div className="flex gap-4 items-center">
                  <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center p-2 border border-white/10 group-hover:border-indigo-500 transition">
                     {g.icon ? <img src={g.icon} className="max-w-full max-h-full object-contain" /> : <span className="text-2xl">💳</span>}
                  </div>
                  <div className="text-right">
                    <p className="font-black text-white text-lg">{g.name}</p>
                    {g.description && <p className="text-[10px] text-slate-500">{g.description}</p>}
                  </div>
                </div>
                <div className="text-indigo-400 font-bold">←</div>
              </button>
            ))}
            {config.paymentGateways.filter(g => g.active).length === 0 && (
              <p className="text-center text-slate-500 py-10">لا توجد وسائل دفع نشطة حالياً.</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (step === 'payment' && selectedGateway) {
    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" onClick={onClose}></div>
        <div className="relative w-full max-w-lg glass border-indigo-500/20 rounded-[40px] p-8 shadow-2xl">
          <button onClick={() => setStep('gateway-selection')} className="absolute top-6 right-6 text-slate-500">← رجوع</button>
          
          <div className="text-center mb-8">
             <div className="w-20 h-20 bg-indigo-600 rounded-3xl mx-auto flex items-center justify-center mb-4 font-black text-2xl shadow-xl shadow-indigo-600/30 overflow-hidden p-3">
                {selectedGateway.icon ? <img src={selectedGateway.icon} className="w-full h-full object-contain" /> : selectedGateway.name.charAt(0)}
             </div>
             <h2 className="text-2xl font-black">{selectedGateway.name}</h2>
             <div className="mt-4 p-6 bg-slate-900/50 rounded-[30px] text-right text-xs border border-white/5 space-y-3">
                <p className="text-slate-400">حول مبلغ <span className="text-white font-black">{selectedPlan.price} ج.م</span> إلى:</p>
                <div className="bg-indigo-600/10 p-4 rounded-2xl border border-indigo-500/20 text-center relative group">
                   <p className="text-2xl font-black text-indigo-400 tracking-widest">{selectedGateway.details}</p>
                   <button onClick={() => navigator.clipboard.writeText(selectedGateway.details)} className="absolute left-2 top-1/2 -translate-y-1/2 p-2 text-indigo-400 opacity-0 group-hover:opacity-100 transition">📋</button>
                </div>
                {selectedGateway.description && <p className="text-[10px] text-indigo-300 italic text-center">"{selectedGateway.description}"</p>}
                <p className="text-[10px] text-slate-500 border-t border-white/5 pt-3">* بعد التحويل، ارفع صورة الإيصال ليقوم المسؤول بتفعيل رصيدك.</p>
             </div>
          </div>

          <div className="space-y-4">
             <div className="relative group overflow-hidden">
                <div className="w-full bg-slate-900 border border-dashed border-white/20 rounded-2xl p-8 text-center text-xs text-slate-400 group-hover:border-indigo-500 transition">
                   {receiptBase64 ? '✅ تم اختيار الإيصال' : '📎 ارفع صورة إيصال التحويل'}
                </div>
                <input type="file" onChange={handleFile} className="absolute inset-0 opacity-0 cursor-pointer" />
             </div>
             {receiptBase64 && <img src={receiptBase64} className="w-full h-32 object-contain rounded-xl border border-white/10" />}
             <button onClick={handleFinalSubmit} className="w-full bg-indigo-600 py-4 rounded-2xl font-black shadow-xl shadow-indigo-600/20 hover:scale-105 active:scale-95 transition">تأكيد عملية الشحن</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" onClick={onClose}></div>
      <div className="relative w-full max-w-4xl glass border-white/10 rounded-[50px] p-10 shadow-2xl">
        <h2 className="text-4xl font-black mb-4 text-center">باقات الكوينز</h2>
        <p className="text-slate-400 text-center mb-12">اختر الباقة المناسبة لمشروعك</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map(plan => (
            <div key={plan.id} onClick={() => { setSelectedPlan(plan); setStep('gateway-selection'); }} className={`glass p-8 rounded-[40px] border border-white/10 text-center hover:scale-105 cursor-pointer transition ${plan.popular ? 'border-indigo-500 ring-2 ring-indigo-500/20' : ''}`}>
               <div className="text-4xl mb-4">💎</div>
               <h3 className="text-4xl font-black mb-2">{plan.points}</h3>
               <p className="text-[10px] uppercase font-bold text-slate-500 mb-6">كوين ابتكار</p>
               <div className="text-2xl font-black text-indigo-400 mb-8">{plan.price} ج.م</div>
               <button className="w-full py-4 bg-white/5 rounded-2xl text-xs font-bold">شحن الآن</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
