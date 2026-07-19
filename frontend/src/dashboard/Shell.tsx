import {useEffect, useMemo, useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {
  Bell, Building2, CalendarDays, CheckCircle2, ChevronDown, ChevronLeft, Command,
  LogOut, Mail, Menu, Moon, Search, Sparkles, Sun,
} from 'lucide-react';
import {apiFetch} from '../api/client';
import {navItems} from './navigation';
import {DashboardRoutes} from './routes';
import {useDashboardUi} from './store';
import type {CompanyScope, Lang, View} from './types';

export function Shell({lang, setLang, onChangeCompany, onLogout}: {
  lang: Lang;
  setLang: (lang: Lang) => void;
  onChangeCompany: () => void;
  onLogout: () => void;
}) {
  const ar = lang === 'ar';
  const location = useLocation();
  const navigate = useNavigate();
  const {menuOpen, darkMode, setMenuOpen, toggleTheme} = useDashboardUi();
  const [apiOnline, setApiOnline] = useState(false);
  const [globalQuery,setGlobalQuery]=useState('');
  const company = JSON.parse(localStorage.getItem('corvax_company') || '{}');
  const scope = (company.id || 'holding') as CompanyScope;
  const apiCompanyId = Number(company.apiId || 1);
  const user = JSON.parse(localStorage.getItem('corvax_user') || '{}');
  const userName = user.name || user.name_ar || user.name_en || (ar ? 'مستخدم CORVAX' : 'CORVAX User');
  const view = (location.pathname.split('/').filter(Boolean)[0] || 'executive') as View;
  const availableNav = useMemo(() => navItems.filter((item) => item.scope.includes(scope)), [scope]);
  const current = availableNav.find((item) => item.key === view) || availableNav[0];
  const formattedDate = new Intl.DateTimeFormat(ar ? 'ar-SA' : 'en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date());

  useEffect(() => {
    apiFetch('/api/v1/modules/summary')
      .then((response) => setApiOnline(response.ok))
      .catch(() => setApiOnline(false));
  }, []);

  useEffect(() => {
    if (!availableNav.some((item) => item.key === view)) navigate('/executive', {replace: true});
  }, [availableNav, navigate, view]);

  function selectView(next: View) {
    navigate(`/${next}`);
    setMenuOpen(false);
  }

  return <main className={`dash ${darkMode ? 'theme-dark' : ''}`} dir={ar ? 'rtl' : 'ltr'}>
    <aside className={menuOpen ? 'open' : ''}>
      <div className="brand dark brand-sidebar">
        <div className="corvax-symbol" aria-hidden="true"><span>C</span></div>
        <div><strong>CORVAX</strong><span>BUSINESS PLATFORM</span></div>
      </div>
      <div className="nav-section-label">{ar ? 'مساحة العمل' : 'Workspace'}</div>
      <nav>{availableNav.map((item) => {
        const Icon = item.icon;
        return <button key={item.key} onClick={() => selectView(item.key)} className={view === item.key ? 'active' : ''}>
          <span className="nav-icon"><Icon size={18}/></span>
          <span className="nav-copy"><strong>{ar ? item.ar : item.en}</strong><small>{ar ? item.en : item.ar}</small></span>
          <ChevronLeft className="nav-chevron" size={14}/>
        </button>;
      })}</nav>
      <div className="sidebar-footer">
        <button className="theme-switch" onClick={toggleTheme} aria-label={ar ? 'تغيير المظهر' : 'Toggle theme'}>
          <Moon size={16}/><span>{ar ? 'الوضع الليلي' : 'Dark mode'}</span><i className={darkMode ? 'on' : ''}><b/></i><Sun size={16}/>
        </button>
        <div className="sidebar-user">
          <div className="avatar">{String(userName).charAt(0)}</div>
          <div><strong>{userName}</strong><span>{ar ? 'مستخدم معتمد' : 'Authorized user'}</span></div>
          <button className="logout-icon" onClick={onLogout} title={ar ? 'تسجيل الخروج' : 'Logout'}><LogOut size={17}/></button>
        </div>
        <div className="version-line"><span>© 2026 CORVAX</span><b>v1.0 RC23</b></div>
      </div>
    </aside>

    {menuOpen && <button className="menu-backdrop" onClick={() => setMenuOpen(false)} aria-label={ar ? 'إغلاق القائمة' : 'Close menu'}/>} 

    <section className="workspace">
      <header className="app-header">
        <button className="mobile-menu" onClick={() => setMenuOpen(true)} aria-label={ar ? 'فتح القائمة' : 'Open menu'}><Menu size={20}/></button>
        <div className="global-search"><Search size={18}/><input value={globalQuery} onChange={(e)=>setGlobalQuery(e.target.value)} onKeyDown={(e)=>{if(e.key==='Enter'&&globalQuery.trim().length>=2){navigate(`/workbench?q=${encodeURIComponent(globalQuery.trim())}`)}}} aria-label={ar ? 'البحث في النظام' : 'Search system'} placeholder={ar ? 'البحث في النظام...' : 'Search in system...'}/><kbd><Command size={12}/> K</kbd></div>
        <div className="header-actions">
          <button className="icon-action" title={ar ? 'المفضلة' : 'Favorites'}><Sparkles size={18}/></button>
          <button className="icon-action with-badge" title={ar ? 'التنبيهات' : 'Notifications'}><Bell size={18}/><i>12</i></button>
          <button className="icon-action with-badge" title={ar ? 'الرسائل' : 'Messages'}><Mail size={18}/><i>5</i></button>
          <button className="icon-action" title={ar ? 'التقويم' : 'Calendar'}><CalendarDays size={18}/></button>
          <button className="company-switcher" onClick={onChangeCompany}><span className="company-badge"><Building2 size={18}/></span><span><strong>{ar ? (company.name_ar || 'المجموعة القابضة') : (company.name_en || 'Holding Group')}</strong><small>CORVAX Holding Co.</small></span><ChevronDown size={15}/></button>
          <button className="language-compact" onClick={() => setLang(ar ? 'en' : 'ar')}>{ar ? 'EN' : 'ع'}</button>
          <div className="user-profile"><div className="avatar">{String(userName).charAt(0)}</div><div><strong>{userName}</strong><small>{ar ? 'مستخدم معتمد' : 'Authorized user'}</small></div><ChevronDown size={14}/></div>
        </div>
      </header>

      <div className="page-heading">
        <div><span>{ar ? 'مرحبًا بعودتك' : 'Welcome back'}</span><h1>{view === 'executive' ? (ar ? `مرحبًا ${String(userName).split(' ')[0]} 👋` : `Hello ${String(userName).split(' ')[0]} 👋`) : (ar ? current.ar : current.en)}</h1><p>{view === 'executive' ? (ar ? 'إليك ملخصًا حيًا لأداء أعمالك والقرارات التي تحتاج اهتمامك.' : 'Here is a live view of business performance and decisions needing attention.') : (ar ? 'بيانات تشغيلية ومالية مترابطة مع إمكانية التتبع حتى المستند الأصلي.' : 'Connected operational and financial data with drill-through to source documents.')}</p></div>
        <div className="heading-side"><div className="current-date"><CalendarDays size={18}/><span><strong>{formattedDate}</strong><small>{new Date().toLocaleDateString(ar ? 'ar-SA' : 'en-GB')}</small></span></div><div className={`status-pill ${apiOnline ? '' : 'offline'}`}><CheckCircle2 size={16}/>{apiOnline ? (ar ? 'متصل' : 'Connected') : (ar ? 'غير متصل' : 'Offline')}</div></div>
      </div>

      <DashboardRoutes ar={ar} companyId={apiCompanyId} scope={scope}/>
    </section>
  </main>;
}
