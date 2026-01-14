
import React, { useState } from 'react';

interface AuthModalProps {
  onClose: () => void;
  onLogin: (email: string, pass: string) => void;
  onRegister: (name: string, email: string, pass: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, onLogin, onRegister }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      onLogin(formData.email, formData.password);
    } else {
      onRegister(formData.name, formData.email, formData.password);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-md glass border-white/10 rounded-[40px] p-10 shadow-2xl">
        <h2 className="text-3xl font-black mb-2 text-center">{isLogin ? 'مرحباً بعودتك' : 'انضم إلينا'}</h2>
        <p className="text-slate-500 text-center mb-8 text-xs">{isLogin ? 'سجل دخولك لمتابعة مشاريعك' : 'ابدأ رحلة الابتكار اليوم'}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input required placeholder="الاسم الكامل" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-2xl px-5 py-4 text-sm" />
          )}
          <input required type="email" placeholder="البريد الإلكتروني" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-2xl px-5 py-4 text-sm" />
          <input required type="password" placeholder="كلمة المرور" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-2xl px-5 py-4 text-sm" />
          <button className="w-full bg-indigo-600 font-black py-4 rounded-2xl shadow-xl shadow-indigo-600/20">{isLogin ? 'دخول' : 'إنشاء حساب'}</button>
        </form>

        <div className="mt-8 text-center text-xs">
          <span className="text-slate-500">{isLogin ? 'ليس لديك حساب؟' : 'لديك حساب بالفعل؟'}</span>
          <button onClick={() => setIsLogin(!isLogin)} className="text-indigo-400 font-bold mr-2">{isLogin ? 'سجل الآن' : 'سجل دخول'}</button>
        </div>
      </div>
    </div>
  );
};
