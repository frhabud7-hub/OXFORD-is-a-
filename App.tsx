
import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Builder } from './components/Builder';
import { AuthModal } from './components/AuthModal';
import { BillingModal } from './components/BillingModal';
import { AdminDashboard } from './components/AdminDashboard';
import { ViewMode, User, SiteConfig, PaymentRequest } from './types';

const INITIAL_CONFIG: SiteConfig = {
  name: 'منصتك AI',
  logo: '',
  primaryColor: '#4f46e5',
  secondaryColor: '#9333ea',
  heroTitle: 'بناء التطبيقات بالذكاء الاصطناعي',
  heroSubtitle: 'حول فكرتك إلى مشروع كامل (Frontend + Backend) في ثوانٍ',
  services: ['بناء تطبيقات الويب', 'تصميم قواعد البيانات', 'توليد واجهات احترافية', 'مساعد برمج ذكي'],
  paymentGateways: [
    { id: 'vodafone', name: 'فودافون كاش', active: true, details: '01012345678', description: 'التحويل متاح 24 ساعة' },
    { id: 'instapay', name: 'إنستا باي', active: true, details: 'mansatak@instapay', description: 'تحويل فوري ومجاني' }
  ],
  footerText: 'جميع الحقوق محفوظة لمنصتك AI 2024',
  coinPrice: 2,
  coupons: [],
  announcements: ['مرحباً بكم في النسخة الجديدة من منصتك AI!'],
  systemInstruction: 'You are the SUPREME AI ARCHITECT. Build full scalable web apps with React and Node.js. Use Tailwind for UI. Return JSON structure as defined.',
  blockedIPs: [],
  apiStatus: 'active'
};

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.Landing);
  const [config, setConfig] = useState<SiteConfig>(INITIAL_CONFIG);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>([]);
  
  const [showAuth, setShowAuth] = useState(false);
  const [showBilling, setShowBilling] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminAuth, setAdminAuth] = useState({ user: '', pass: '' });

  useEffect(() => {
    const savedConfig = localStorage.getItem('mansatak_config');
    const savedUsers = localStorage.getItem('mansatak_users');
    const savedSession = localStorage.getItem('mansatak_session');
    const savedPayments = localStorage.getItem('mansatak_payments');

    if (savedConfig) setConfig(JSON.parse(savedConfig));
    if (savedUsers) setUsers(JSON.parse(savedUsers));
    if (savedSession) {
      const session = JSON.parse(savedSession);
      if (savedUsers) {
        const fullUsers: User[] = JSON.parse(savedUsers);
        const liveUser = fullUsers.find(u => u.id === session.id);
        if (liveUser && liveUser.status === 'active') setCurrentUser(liveUser);
      }
    }
    if (savedPayments) setPaymentRequests(JSON.parse(savedPayments));
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--primary-color', config.primaryColor);
    document.documentElement.style.setProperty('--secondary-color', config.secondaryColor);
  }, [config]);

  const syncData = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  const handleRegister = (name: string, email: string, pass: string) => {
    const newUser: User = {
      id: 'USR_' + Math.random().toString(36).substr(2, 9),
      name, email, password: pass,
      balance: 10, isLoggedIn: true, isAdmin: false,
      banner: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=2070&auto=format&fit=crop',
      registrationDate: new Date().toISOString(), status: 'active'
    };
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    setCurrentUser(newUser);
    syncData('mansatak_users', updatedUsers);
    syncData('mansatak_session', newUser);
    setView(ViewMode.Builder);
  };

  const handleLogin = (email: string, pass: string) => {
    const user = users.find(u => u.email === email && u.password === pass);
    if (user) {
      if (user.status === 'banned') return alert('⚠️ الحساب محظور.');
      setCurrentUser({ ...user, isLoggedIn: true });
      syncData('mansatak_session', { ...user, isLoggedIn: true });
      setView(ViewMode.Dashboard);
    } else {
      alert('⚠️ بيانات خاطئة');
    }
  };

  const performAdminLogin = (username: string, pass: string) => {
    const u = username.toLowerCase();
    if ((u === 'abud' || u === 'oxford' || u === 'admin') && pass === '123456') {
      const admin: User = {
        id: 'ADMIN_ROOT', name: username.toUpperCase(), email: 'admin@mansatak.ai',
        balance: 999999, isLoggedIn: true, isAdmin: true,
        registrationDate: new Date().toISOString(), status: 'active'
      };
      setCurrentUser(admin);
      setView(ViewMode.Admin);
      setShowAdminLogin(false);
    } else {
      alert('❌ فشل الدخول');
    }
  };

  const submitPaymentRequest = (req: Omit<PaymentRequest, 'id' | 'status' | 'timestamp'>) => {
    const newRequest: PaymentRequest = {
      ...req, id: 'PAY_' + Math.random().toString(36).substr(2, 9),
      status: 'pending', timestamp: Date.now()
    };
    const updatedPayments = [newRequest, ...paymentRequests];
    setPaymentRequests(updatedPayments);
    syncData('mansatak_payments', updatedPayments);
    alert('✅ تم إرسال الطلب، سيتم التفعيل بعد مراجعة الإيصال.');
  };

  if (config.apiStatus === 'maintenance' && !currentUser?.isAdmin) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center text-center p-6" dir="rtl">
         <div className="text-8xl mb-8">🛠️</div>
         <h1 className="text-3xl font-black mb-4">وضع الصيانة</h1>
         <p className="text-slate-500">نحن نحدث المنصة، سنعود قريباً.</p>
         <button onClick={() => setShowAdminLogin(true)} className="mt-8 text-[10px] text-slate-700">دخول الإدارة</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-['Cairo']">
      <Navbar 
        config={config} setView={setView} currentView={view} user={currentUser}
        onOpenAuth={() => setShowAuth(true)} onOpenBilling={() => setShowBilling(true)}
        onAdminAttempt={() => setShowAdminLogin(true)}
      />
      
      <main>
        {view === ViewMode.Landing && <Hero config={config} onStart={() => currentUser?.isLoggedIn ? setView(ViewMode.Builder) : setShowAuth(true)} />}
        
        {view === ViewMode.Admin && currentUser?.isAdmin && (
          <AdminDashboard 
            config={config} setConfig={(c) => { setConfig(c); syncData('mansatak_config', c); }}
            users={users} setUsers={(u) => { setUsers(u); syncData('mansatak_users', u); }}
            payments={paymentRequests}
            onApprove={(id) => {
              const req = paymentRequests.find(r => r.id === id);
              if (!req) return;
              const updatedPayments = paymentRequests.map(r => r.id === id ? { ...r, status: 'approved' as const } : r);
              setPaymentRequests(updatedPayments);
              const updatedUsers = users.map(u => u.id === req.userId ? { ...u, balance: u.balance + req.coins } : u);
              setUsers(updatedUsers);
              syncData('mansatak_users', updatedUsers);
              syncData('mansatak_payments', updatedPayments);
              alert(`✅ تم شحن الرصيد للمستخدم.`);
            }}
          />
        )}

        {view === ViewMode.Builder && currentUser && (
          <Builder 
            user={currentUser} config={config}
            deductCredit={() => {
              if (currentUser.isAdmin) return true;
              const updated = { ...currentUser, balance: currentUser.balance - 1 };
              setCurrentUser(updated);
              const updatedUsers = users.map(u => u.id === currentUser.id ? updated : u);
              setUsers(updatedUsers);
              syncData('mansatak_users', updatedUsers);
              return true;
            }} 
            onOpenBilling={() => setShowBilling(true)} 
          />
        )}

        {view === ViewMode.Dashboard && currentUser && (
          <div className="pt-32 px-10 max-w-7xl mx-auto" dir="rtl">
             <h2 className="text-3xl font-black mb-8">مرحباً بك، {currentUser.name}</h2>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div onClick={() => setView(ViewMode.Builder)} className="glass p-12 rounded-[40px] text-center cursor-pointer hover:border-primary transition group border-dashed border-2">
                   <div className="text-6xl mb-4 group-hover:scale-110 transition">✨</div>
                   <p className="font-black text-slate-400">بدء مشروع جديد</p>
                </div>
             </div>
          </div>
        )}
      </main>

      {showAdminLogin && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={() => setShowAdminLogin(false)}></div>
          <div className="relative w-full max-w-sm glass border-indigo-500/30 rounded-[35px] p-8" dir="rtl">
            <h2 className="text-xl font-black text-white text-center mb-6">دخول المسؤول</h2>
            <form onSubmit={(e) => { e.preventDefault(); performAdminLogin(adminAuth.user, adminAuth.pass); }} className="space-y-4">
              <input type="text" placeholder="اسم المستخدم" value={adminAuth.user} onChange={e => setAdminAuth({...adminAuth, user: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-2xl px-5 py-3 text-xs" />
              <input type="password" placeholder="كلمة المرور" value={adminAuth.pass} onChange={e => setAdminAuth({...adminAuth, pass: e.target.value})} className="w-full bg-slate-900 border border-white/10 rounded-2xl px-5 py-3 text-xs" />
              <button className="w-full bg-indigo-600 font-black py-3 rounded-2xl mt-4">تحقق ودخول</button>
            </form>
          </div>
        </div>
      )}

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onLogin={handleLogin} onRegister={handleRegister} />}
      {showBilling && <BillingModal user={currentUser!} config={config} onClose={() => setShowBilling(false)} onSubmitRequest={submitPaymentRequest} />}
    </div>
  );
};

export default App;
