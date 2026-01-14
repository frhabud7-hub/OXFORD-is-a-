
import React, { useState, useRef } from 'react';
import { SiteConfig, User, PaymentRequest, Coupon, SupportTicket, PaymentGateway } from '../types';

interface AdminProps {
  config: SiteConfig;
  setConfig: (c: SiteConfig) => void;
  users: User[];
  setUsers: (u: User[]) => void;
  payments: PaymentRequest[];
  onApprove: (id: string) => void;
}

export const AdminDashboard: React.FC<AdminProps> = ({ config, setConfig, users, setUsers, payments, onApprove }) => {
  const [activeSection, setActiveSection] = useState('stats');
  const [tempData, setTempData] = useState({
    couponCode: '',
    couponDiscount: '',
    ip: '',
    announcement: '',
    service: ''
  });
  
  const [newGateway, setNewGateway] = useState({
    name: '',
    details: '',
    description: '',
    icon: ''
  });

  const logoInputRef = useRef<HTMLInputElement>(null);
  const gatewayIconRef = useRef<HTMLInputElement>(null);

  const sidebarItems = [
    { id: 'stats', label: '📊 الإحصائيات العامة', desc: 'متابعة النمو والنشاط' },
    { id: 'users', label: '👥 إدارة المستخدمين', desc: 'تعديل الرصيد والحظر' },
    { id: 'payments', label: '💰 طلبات الشحن', desc: 'مراجعة إيصالات الدفع' },
    { id: 'coupons', label: '🎫 الكوبونات', desc: 'إدارة الخصومات' },
    { id: 'pricing', label: '🏷️ تسعير الكوينز', desc: 'تعديل قيمة الباقات' },
    { id: 'design', label: '🎨 تصميم الموقع', desc: 'الهيرو والألوان' },
    { id: 'api', label: '🔌 واجهة Gemini', desc: 'إدارة النماذج والـ API' },
    { id: 'security', label: '🛡️ الحماية والتاج', desc: 'قائمة الـ IP المحظورة' },
    { id: 'logs', label: '📜 سجل الأحداث', desc: 'متابعة كل ما يحدث' },
    { id: 'announcements', label: '📢 الإشعارات العامة', desc: 'رسائل للمستخدمين' },
    { id: 'support', label: '🎧 الدعم الفني', desc: 'رسائل وتذاكر الدعم' },
    { id: 'privacy', label: '🤖 سياسة الخصوصية', desc: 'تعليمات المحرك الذكي' },
    { id: 'deployment', label: '🚀 النشر والجمهور', desc: 'إحصائيات المواقع المولدة' },
    { id: 'services', label: '🏗️ إدارة الخدمات', desc: 'الخدمات المعروضة' },
    { id: 'gateways', label: '💳 بوابات الدفع', desc: 'إدارة وسائل الدفع' }
  ];

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setConfig({ ...config, logo: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handleGatewayIconUpload = (e: React.ChangeEvent<HTMLInputElement>, isNew: boolean, id?: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        if (isNew) {
          setNewGateway({ ...newGateway, icon: base64 });
        } else if (id) {
          const updated = config.paymentGateways.map(g => g.id === id ? { ...g, icon: base64 } : g);
          setConfig({ ...config, paymentGateways: updated });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const addGateway = () => {
    if (!newGateway.name || !newGateway.details) return;
    const g: PaymentGateway = {
      id: 'GW_' + Date.now(),
      name: newGateway.name,
      details: newGateway.details,
      description: newGateway.description,
      icon: newGateway.icon,
      active: true
    };
    setConfig({ ...config, paymentGateways: [...config.paymentGateways, g] });
    setNewGateway({ name: '', details: '', description: '', icon: '' });
  };

  const updateGateway = (id: string, field: keyof PaymentGateway, value: any) => {
    const updated = config.paymentGateways.map(g => g.id === id ? { ...g, [field]: value } : g);
    setConfig({ ...config, paymentGateways: updated });
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'stats':
        return (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
            <StatCard label="المستخدمين" value={users.length} icon="👥" />
            <StatCard label="المبيعات الكلية" value={`${payments.filter(p => p.status === 'approved').reduce((a, b) => a + b.amount, 0)} ج.م`} icon="💵" />
            <StatCard label="طلبات معلقة" value={payments.filter(p => p.status === 'pending').length} icon="⏳" />
            <StatCard label="IP محظور" value={config.blockedIPs.length} icon="🛡️" />
          </div>
        );

      case 'users':
        return (
          <div className="glass rounded-[30px] md:rounded-[40px] overflow-hidden border border-white/10 shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-indigo-600/10 text-slate-400">
                  <tr>
                    <th className="px-4 md:px-8 py-4 md:py-6 font-black uppercase tracking-widest">المستخدم</th>
                    <th className="px-4 md:px-8 py-4 md:py-6 font-black uppercase tracking-widest text-center">الرصيد</th>
                    <th className="px-4 md:px-8 py-4 md:py-6 font-black uppercase tracking-widest text-center">الحالة</th>
                    <th className="px-4 md:px-8 py-4 md:py-6 font-black uppercase tracking-widest text-center">تحكم</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-white/5 transition group">
                      <td className="px-4 md:px-8 py-4 md:py-6">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-black">{u.name.charAt(0)}</div>
                            <div className="min-w-0">
                              <div className="font-black text-white text-xs truncate">{u.name}</div>
                              <div className="text-[9px] text-slate-500 truncate">{u.email}</div>
                            </div>
                         </div>
                      </td>
                      <td className="px-4 md:px-8 py-4 md:py-6 font-black text-indigo-400 text-center">{u.balance} 💎</td>
                      <td className="px-4 md:px-8 py-4 md:py-6 text-center">
                         <span className={`px-2 py-1 rounded-lg text-[8px] font-black ${u.status === 'active' ? 'bg-green-600/10 text-green-400' : 'bg-red-600/10 text-red-400'}`}>
                           {u.status === 'active' ? 'نشط' : 'محظور'}
                         </span>
                      </td>
                      <td className="px-4 md:px-8 py-4 md:py-6">
                         <div className="flex gap-2 justify-center">
                            <button onClick={() => {
                              const amt = prompt('أدخل قيمة الرصيد الجديدة:', u.balance.toString());
                              if (amt) setUsers(users.map(user => user.id === u.id ? { ...user, balance: parseInt(amt) } : user));
                            }} className="bg-indigo-600 text-white p-2 rounded-lg text-[10px]">💎</button>
                            <button onClick={() => {
                              if(confirm(`هل تريد تغيير حالة ${u.name}؟`)) {
                                setUsers(users.map(user => user.id === u.id ? { ...user, status: user.status === 'active' ? 'banned' : 'active' } : user));
                              }
                            }} className={`${u.status === 'active' ? 'bg-red-600' : 'bg-green-600'} text-white p-2 rounded-lg text-[10px]`}>🚫</button>
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'payments':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-black">💰 مراجعة إيصالات الشحن</h3>
            <div className="grid grid-cols-1 gap-4">
              {payments.filter(p => p.status === 'pending').map(p => (
                <div key={p.id} className="glass p-4 md:p-8 rounded-[30px] md:rounded-[40px] border border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl">
                  <div className="flex gap-6 items-center w-full">
                    <img src={p.receiptImage} className="w-16 h-24 md:w-24 md:h-32 object-cover rounded-2xl md:rounded-3xl border-4 border-white/5 cursor-pointer" onClick={() => window.open(p.receiptImage)} />
                    <div className="space-y-1 min-w-0">
                      <h4 className="font-black text-lg truncate">{p.userName}</h4>
                      <p className="text-xs text-indigo-400 font-bold">{p.coins} كوينز | {p.amount} ج.م</p>
                      <p className="text-[10px] text-slate-500">الوسيلة: {p.gatewayName}</p>
                    </div>
                  </div>
                  <div className="flex gap-3 w-full md:w-auto">
                    <button onClick={() => onApprove(p.id)} className="flex-1 md:flex-none bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-xs">قبول</button>
                    <button className="flex-1 md:flex-none bg-red-600/10 text-red-500 border border-red-500/20 px-8 py-4 rounded-2xl font-black text-xs">رفض</button>
                  </div>
                </div>
              ))}
              {payments.filter(p => p.status === 'pending').length === 0 && (
                <div className="py-20 text-center opacity-20">لا توجد طلبات شحن معلقة حالياً.</div>
              )}
            </div>
          </div>
        );

      case 'coupons':
        return (
          <div className="space-y-6">
            <div className="glass p-6 md:p-8 rounded-[30px] md:rounded-[40px] flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1 w-full space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase">كود الخصم الجديد</label>
                <input value={tempData.couponCode} onChange={e => setTempData({...tempData, couponCode: e.target.value.toUpperCase()})} className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl text-xs" placeholder="OFF50" />
              </div>
              <div className="w-full md:w-32 space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase">نسبة الخصم</label>
                <input type="number" value={tempData.couponDiscount} onChange={e => setTempData({...tempData, couponDiscount: e.target.value})} className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl text-xs" placeholder="50" />
              </div>
              <button onClick={() => {
                if(!tempData.couponCode || !tempData.couponDiscount) return;
                const newCoupon: Coupon = { code: tempData.couponCode, discount: parseInt(tempData.couponDiscount), expiry: '2025-12-31', usedBy: [] };
                setConfig({...config, coupons: [...config.coupons, newCoupon]});
                setTempData({...tempData, couponCode: '', couponDiscount: ''});
              }} className="w-full md:w-auto bg-indigo-600 px-8 py-4 rounded-2xl font-black text-xs">إضافة الكوبون</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               {config.coupons.map(c => (
                 <div key={c.code} className="glass p-5 rounded-2xl flex justify-between items-center border border-indigo-500/20">
                    <div>
                      <div className="font-black text-sm">{c.code}</div>
                      <div className="text-[10px] text-green-400">خصم بقيمة {c.discount}%</div>
                    </div>
                    <button onClick={() => setConfig({...config, coupons: config.coupons.filter(co => co.code !== c.code)})} className="text-red-500 hover:scale-110 transition">🗑️</button>
                 </div>
               ))}
            </div>
          </div>
        );

      case 'pricing':
        return (
          <div className="glass p-8 md:p-12 rounded-[40px] space-y-8">
             <h3 className="text-2xl font-black">🏷️ تعديل تسعير المنصة</h3>
             <div className="space-y-4">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest">سعر الكوين الواحد (ج.م)</label>
                <div className="flex items-center gap-6">
                   <input type="number" step="0.1" value={config.coinPrice} onChange={e => setConfig({...config, coinPrice: parseFloat(e.target.value)})} className="flex-1 bg-slate-950 border border-white/10 p-6 rounded-[30px] text-4xl font-black text-indigo-400" />
                   <div className="text-xl font-bold text-slate-500">جنية</div>
                </div>
             </div>
             <p className="text-[10px] text-yellow-500 bg-yellow-500/10 p-4 rounded-2xl">ملاحظة: تغيير السعر يؤثر فوراً على جميع الباقات المعروضة للمستخدمين.</p>
          </div>
        );

      case 'design':
        return (
          <div className="space-y-8">
            <div className="glass p-8 md:p-12 rounded-[40px] space-y-8 border border-white/10">
              <h3 className="text-xl font-black">🎨 المظهر العام للهوية</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-500 uppercase">اسم المنصة</label>
                   <input value={config.name} onChange={e => setConfig({...config, name: e.target.value})} className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl text-xs" />
                 </div>
                 <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-500 uppercase">شعار الموقع</label>
                   <button onClick={() => logoInputRef.current?.click()} className="w-full bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 p-4 rounded-2xl text-[10px] font-black">رفع شعار جديد</button>
                   <input type="file" ref={logoInputRef} className="hidden" onChange={handleLogoUpload} accept="image/*" />
                 </div>
                 <div className="md:col-span-2 space-y-2">
                   <label className="text-[10px] font-black text-slate-500 uppercase">عنوان الهيرو الرئيسي</label>
                   <input value={config.heroTitle} onChange={e => setConfig({...config, heroTitle: e.target.value})} className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl text-xs font-black" />
                 </div>
                 <div className="md:col-span-2 space-y-2">
                   <label className="text-[10px] font-black text-slate-500 uppercase">وصف الهيرو التعريفي</label>
                   <textarea value={config.heroSubtitle} onChange={e => setConfig({...config, heroSubtitle: e.target.value})} className="w-full h-32 bg-slate-900 border border-white/10 p-4 rounded-2xl text-xs resize-none" />
                 </div>
              </div>
            </div>
          </div>
        );

      case 'api':
        return (
          <div className="glass p-8 md:p-12 rounded-[40px] space-y-8">
            <h3 className="text-xl font-black">🔌 إدارة واجهة Gemini</h3>
            <div className="p-8 bg-green-600/10 border border-green-600/20 rounded-[30px] flex justify-between items-center">
               <div>
                 <div className="font-black text-green-400">Gemini 3 Pro Supreme</div>
                 <div className="text-[10px] text-slate-500">نشط وجاهز لمعالجة الأوامر البرمجية</div>
               </div>
               <div className="w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
            </div>
            <div className="space-y-4">
               <label className="text-[10px] font-black text-slate-500 uppercase">حالة الموقع للعامة</label>
               <select value={config.apiStatus} onChange={e => setConfig({...config, apiStatus: e.target.value as any})} className="w-full bg-slate-900 border border-white/10 p-5 rounded-3xl text-xs font-black">
                 <option value="active">🟢 متاح للجميع</option>
                 <option value="maintenance">🔴 وضع الصيانة</option>
               </select>
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="glass p-8 md:p-12 rounded-[40px] space-y-8">
            <h3 className="text-xl font-black">🛡️ الحماية والقائمة السوداء</h3>
            <div className="flex flex-col md:flex-row gap-4">
              <input value={tempData.ip} onChange={e => setTempData({...tempData, ip: e.target.value})} placeholder="أدخل عنوان IP للحظر..." className="flex-1 bg-slate-900 border border-white/10 p-4 rounded-2xl text-xs" />
              <button onClick={() => {
                if(!tempData.ip) return;
                setConfig({...config, blockedIPs: [...config.blockedIPs, tempData.ip]});
                setTempData({...tempData, ip: ''});
              }} className="bg-red-600 px-10 py-4 rounded-2xl font-black text-xs">حظر IP</button>
            </div>
            <div className="flex flex-wrap gap-2 mt-6">
               {config.blockedIPs.map(ip => (
                 <div key={ip} className="bg-red-600/10 border border-red-600/20 px-4 py-2 rounded-xl flex items-center gap-3">
                   <span className="text-[10px] font-mono">{ip}</span>
                   <button onClick={() => setConfig({...config, blockedIPs: config.blockedIPs.filter(i => i !== ip)})} className="text-red-500 font-bold">×</button>
                 </div>
               ))}
               {config.blockedIPs.length === 0 && <p className="text-xs text-slate-600 italic">لا توجد عناوين IP محظورة.</p>}
            </div>
          </div>
        );

      case 'logs':
        return (
          <div className="glass rounded-[30px] md:rounded-[40px] overflow-hidden border border-white/10 shadow-2xl">
            <div className="p-6 border-b border-white/5 bg-white/5 flex justify-between items-center">
               <h4 className="font-black text-xs">📜 سجل العمليات المباشر</h4>
            </div>
            <div className="max-h-[500px] overflow-y-auto p-4 space-y-2 no-scrollbar">
               {[...Array(15)].map((_, i) => (
                 <div key={i} className="text-[10px] font-mono p-3 border-b border-white/5 flex justify-between gap-4">
                    <span className="text-slate-500 shrink-0">[{new Date().toLocaleTimeString()}]</span>
                    <span className="text-white truncate">تم تنفيذ عملية توليد تطبيق ذكي بنجاح</span>
                    <span className="text-green-500 shrink-0">OK</span>
                 </div>
               ))}
            </div>
          </div>
        );

      case 'announcements':
        return (
          <div className="glass p-8 md:p-12 rounded-[40px] space-y-8">
            <h3 className="text-xl font-black">📢 مركز الإشعارات العامة</h3>
            <div className="space-y-4">
               <textarea value={tempData.announcement} onChange={e => setTempData({...tempData, announcement: e.target.value})} placeholder="اكتب نص الإشعار هنا..." className="w-full h-32 bg-slate-900 border border-white/10 p-6 rounded-[30px] text-xs resize-none shadow-inner" />
               <button onClick={() => {
                 if(!tempData.announcement) return;
                 setConfig({...config, announcements: [tempData.announcement, ...config.announcements]});
                 setTempData({...tempData, announcement: ''});
                 alert('✅ تم نشر الإشعار بنجاح!');
               }} className="w-full py-5 bg-indigo-600 rounded-3xl font-black text-xs shadow-2xl">نشر الإشعار الآن</button>
            </div>
            <div className="space-y-3 mt-10">
               {config.announcements.map((ann, i) => (
                 <div key={i} className="p-4 bg-white/5 border border-white/10 rounded-2xl flex justify-between items-center group">
                    <p className="text-xs">{ann}</p>
                    <button onClick={() => setConfig({...config, announcements: config.announcements.filter((_, idx) => idx !== i)})} className="text-red-500 opacity-0 group-hover:opacity-100 transition">حذف</button>
                 </div>
               ))}
            </div>
          </div>
        );

      case 'gateways':
        return (
          <div className="glass p-8 md:p-12 rounded-[40px] space-y-10">
            <h3 className="text-xl font-black">💳 إدارة بوابات الدفع</h3>
            
            <div className="p-6 md:p-10 bg-indigo-600/5 border border-indigo-500/20 rounded-[35px] space-y-6">
               <h4 className="text-sm font-black text-indigo-400 uppercase tracking-widest">إضافة بوابة جديدة</h4>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input value={newGateway.name} onChange={e => setNewGateway({...newGateway, name: e.target.value})} placeholder="اسم البوابة (مثال: فودافون كاش)" className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl text-xs font-bold" />
                  <input value={newGateway.details} onChange={e => setNewGateway({...newGateway, details: e.target.value})} placeholder="رقم التحويل / التفاصيل" className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl text-xs font-mono" />
                  <input value={newGateway.description} onChange={e => setNewGateway({...newGateway, description: e.target.value})} placeholder="وصف قصير للعميل" className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl text-xs md:col-span-2" />
                  <div className="md:col-span-2 flex items-center gap-4">
                    <button onClick={() => gatewayIconRef.current?.click()} className="flex-1 bg-white/5 border border-white/10 p-4 rounded-2xl text-[10px] font-black">شعار البوابة</button>
                    <input type="file" ref={gatewayIconRef} className="hidden" accept="image/*" onChange={(e) => handleGatewayIconUpload(e, true)} />
                    {newGateway.icon && <img src={newGateway.icon} className="w-14 h-14 rounded-2xl object-contain bg-white/5 p-2 border border-white/10" />}
                  </div>
               </div>
               <button onClick={addGateway} className="w-full py-5 bg-indigo-600 rounded-[24px] font-black text-xs shadow-2xl">إضافة البوابة</button>
            </div>

            <div className="space-y-6">
               {config.paymentGateways.map((pg, i) => (
                 <div key={pg.id} className="p-6 md:p-8 bg-white/5 border border-white/10 rounded-[35px] space-y-6 group hover:border-indigo-500/30 transition">
                    <div className="flex justify-between items-start">
                       <div className="flex gap-4 items-center">
                          <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center p-2 border border-white/10 group-hover:border-indigo-500 transition relative overflow-hidden">
                             {pg.icon ? <img src={pg.icon} className="max-w-full max-h-full object-contain" /> : <span className="text-2xl grayscale opacity-20">💳</span>}
                          </div>
                          <div>
                            <input value={pg.name} onChange={e => updateGateway(pg.id, 'name', e.target.value)} className="bg-transparent border-none text-xl font-black focus:ring-0 p-0 text-white w-full" />
                            <input value={pg.description || ''} onChange={e => updateGateway(pg.id, 'description', e.target.value)} placeholder="أضف وصفاً هنا..." className="bg-transparent border-none text-[10px] text-slate-500 focus:ring-0 p-0 w-full mt-1" />
                          </div>
                       </div>
                       <div className="flex gap-2">
                          <button onClick={() => updateGateway(pg.id, 'active', !pg.active)} className={`px-4 py-2 rounded-xl text-[10px] font-black transition ${pg.active ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>{pg.active ? 'نشطة' : 'معطلة'}</button>
                          <button onClick={() => setConfig({...config, paymentGateways: config.paymentGateways.filter(g => g.id !== pg.id)})} className="p-2 bg-red-600/10 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition opacity-0 group-hover:opacity-100">🗑️</button>
                       </div>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] text-slate-500 font-bold mr-2 uppercase">رقم الحساب / التفاصيل</label>
                       <input value={pg.details} onChange={e => updateGateway(pg.id, 'details', e.target.value)} className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl text-sm font-mono text-indigo-400 outline-none" />
                    </div>
                 </div>
               ))}
            </div>
          </div>
        );

      case 'privacy':
        return (
          <div className="glass p-8 md:p-12 rounded-[40px] space-y-8">
            <h3 className="text-xl font-black">🤖 عقل المحرك (System Prompt)</h3>
            <p className="text-[10px] text-slate-500">التعديل هنا يغير سلوك الذكاء الاصطناعي وكيفية كتابته للأكواد.</p>
            <textarea 
              value={config.systemInstruction} 
              onChange={e => setConfig({...config, systemInstruction: e.target.value})}
              className="w-full h-96 bg-slate-950 border border-white/10 p-8 rounded-[40px] font-mono text-xs leading-relaxed text-indigo-300 outline-none"
            />
          </div>
        );

      case 'deployment':
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="glass p-12 rounded-[50px] text-center space-y-4 border border-white/5">
                <div className="text-5xl">📦</div>
                <div className="text-5xl font-black text-white">1,429</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">موقع تم توليده</div>
             </div>
             <div className="glass p-12 rounded-[50px] text-center space-y-4 border border-white/5">
                <div className="text-5xl">⚡</div>
                <div className="text-5xl font-black text-white">42ms</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">سرعة الاستجابة</div>
             </div>
             <div className="glass p-12 rounded-[50px] text-center space-y-4 border border-white/5">
                <div className="text-5xl">🌍</div>
                <div className="text-5xl font-black text-white">12</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">دولة مستخدمة</div>
             </div>
          </div>
        );

      case 'services':
        return (
          <div className="glass p-8 md:p-12 rounded-[40px] space-y-8">
            <h3 className="text-xl font-black">🏗️ إدارة الخدمات المعروضة</h3>
            <div className="flex flex-col md:flex-row gap-4">
              <input value={tempData.service} onChange={e => setTempData({...tempData, service: e.target.value})} placeholder="أضف خدمة جديدة (مثال: بناء متاجر إلكترونية)..." className="flex-1 bg-slate-900 border border-white/10 p-4 rounded-2xl text-xs" />
              <button onClick={() => {
                if(!tempData.service) return;
                setConfig({...config, services: [...config.services, tempData.service]});
                setTempData({...tempData, service: ''});
              }} className="bg-indigo-600 px-10 py-4 rounded-2xl font-black text-xs">إضافة</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {config.services.map((s, i) => (
                 <div key={i} className="glass p-4 rounded-2xl flex justify-between items-center group border border-white/5 hover:border-indigo-500/20">
                    <span className="text-sm font-bold">{s}</span>
                    <button onClick={() => setConfig({...config, services: config.services.filter((_, idx) => idx !== i)})} className="text-red-500 opacity-0 group-hover:opacity-100 transition">🗑️</button>
                 </div>
               ))}
            </div>
          </div>
        );

      case 'support':
        return (
          <div className="glass p-20 rounded-[50px] text-center opacity-30 border-dashed border-2 border-white/10">
             <div className="text-8xl mb-8">🎧</div>
             <h3 className="text-2xl font-black">لا توجد تذاكر دعم مفتوحة</h3>
             <p className="mt-4 text-sm font-medium">سيظهر هنا أي رسائل من قسم "اتصل بنا" أو الدعم الفني.</p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen pt-16 bg-[#020617] text-right overflow-hidden relative" dir="rtl">
      {/* Sidebar - Desktop Only */}
      <div className="hidden lg:flex w-80 border-l border-white/5 flex-col p-8 bg-slate-950/50 overflow-y-auto no-scrollbar">
        <div className="mb-12 text-center">
           <div className="w-24 h-24 bg-primary rounded-[40px] mx-auto flex items-center justify-center text-5xl mb-6 shadow-2xl overflow-hidden shadow-primary/30">
             {config.logo ? <img src={config.logo} className="w-full h-full object-contain" /> : 'A'}
           </div>
           <h2 className="text-2xl font-black text-white">{config.name}</h2>
           <div className="mt-2 text-[10px] text-indigo-400 font-black uppercase tracking-[0.2em]">Supreme Root Control</div>
        </div>
        <div className="space-y-2">
          {sidebarItems.map(item => (
            <button 
              key={item.id} 
              onClick={() => setActiveSection(item.id)} 
              className={`w-full flex flex-col items-start p-5 rounded-[28px] transition group relative overflow-hidden ${activeSection === item.id ? 'bg-primary text-white shadow-2xl shadow-primary/20 scale-[1.02]' : 'hover:bg-white/5 text-slate-400'}`}
            >
              <span className="text-xs font-black z-10">{item.label}</span>
              <span className={`text-[8px] mt-1 z-10 font-bold ${activeSection === item.id ? 'text-white/60' : 'text-slate-600'}`}>{item.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Sidebar Trigger - Floating Menu */}
      <div className="lg:hidden fixed bottom-6 left-6 z-[250]">
         <select 
            value={activeSection} 
            onChange={e => setActiveSection(e.target.value)}
            className="bg-indigo-600 text-white font-black px-6 py-4 rounded-3xl shadow-2xl shadow-indigo-600/30 border-none outline-none appearance-none"
         >
            {sidebarItems.map(i => <option key={i.id} value={i.id}>{i.label}</option>)}
         </select>
      </div>

      {/* Main Command Workspace */}
      <div className="flex-1 overflow-y-auto p-6 md:p-16 bg-gradient-to-br from-[#020617] to-indigo-950/10 no-scrollbar">
        <div className="max-w-6xl mx-auto pb-32">
          <div className="mb-12">
             <h1 className="text-4xl md:text-5xl font-black text-white">{sidebarItems.find(i => i.id === activeSection)?.label}</h1>
             <p className="text-slate-500 text-base md:text-lg mt-2 font-medium">{sidebarItems.find(i => i.id === activeSection)?.desc}</p>
          </div>
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
            {renderContent()}
          </div>
        </div>
      </div>
      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; }`}</style>
    </div>
  );
};

const StatCard = ({ label, value, icon }: any) => {
  return (
    <div className={`glass p-8 md:p-10 rounded-[40px] md:rounded-[50px] border border-white/10 hover:border-primary/40 hover:scale-[1.03] transition-all shadow-2xl relative overflow-hidden group`}>
       <div className="text-5xl mb-8 transform transition-transform group-hover:scale-110 group-hover:rotate-6 inline-block">{icon}</div>
       <p className="text-[11px] text-slate-500 font-black uppercase mb-2 tracking-[0.15em]">{label}</p>
       <p className="text-3xl md:text-4xl font-black text-white">{value}</p>
    </div>
  );
};
