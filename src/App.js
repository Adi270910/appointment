import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Bell, 
  Search, 
  ArrowRight,
  X
} from 'lucide-react';
import { ThemeToggle } from './components/ThemeToggle';
import { 
  NAV_ITEMS, 
  MOCK_APPOINTMENTS 
} from './constraints';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { DoctorBooking } from './components/DoctorBooking';
import { AppointmentsList } from './components/AppointmentsList';
import { QueueView } from './components/QueueView';
import { RecordsView } from './components/RecordsView';
import { SettingsView } from './components/SettingsView';

const PlaceholderView = ({ title }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="placeholder-view"
  >
    <div className="placeholder-icon-wrapper">
      <Search size={40} className="placeholder-icon" />
    </div>
    <h2 className="placeholder-title">{title}</h2>
    <p className="placeholder-text">This module is currently being synchronized with the hospital server.</p>
  </motion.div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [appointments, setAppointments] = useState(MOCK_APPOINTMENTS);
  const [view, setView] = useState('HOME');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Reminder', body: '3 Reschedule requests pending review.', time: 'Just now', type: 'system' }
  ]);
  const [showNotifTray, setShowNotifTray] = useState(false);

  useEffect(() => {
    const handleNewNotif = (e) => {
      const newNotif = {
        ...e.detail,
        time: 'Just now',
        type: 'activity'
      };
      setNotifications(prev => [newNotif, ...prev]);
      
      // Auto close after 5 seconds if it's a popup (this is handled by UI logic)
    };

    window.addEventListener('add-notification', handleNewNotif);
    return () => window.removeEventListener('add-notification', handleNewNotif);
  }, []);

  const removeNotif = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const addAppointment = (newApt) => {
    setAppointments(prev => [newApt, ...prev]);
  };

  const renderContent = () => {
    if (view === 'BOOKING' || activeTab === 'doctors') {
      return (
        <DoctorBooking 
          key="booking"
          searchQuery={searchQuery}
          onBack={() => {
            setView('HOME');
            setActiveTab('dashboard');
          }} 
          onAppointmentCreated={addAppointment} 
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            key="dashboard"
            appointments={appointments} 
            searchQuery={searchQuery}
            onBookClick={() => setView('BOOKING')} 
          />
        );
      case 'appointments':
        return <AppointmentsList appointments={appointments} searchQuery={searchQuery} />;
      case 'queue':
        return <QueueView searchQuery={searchQuery} />;
      case 'records':
        return <RecordsView searchQuery={searchQuery} />;
      case 'settings':
        return <SettingsView searchQuery={searchQuery} />;
      default:
        return <Dashboard appointments={appointments} onBookClick={() => setView('BOOKING')} />;
    }
  };

  return (
    <div className="app-container font-sans selection-highlight relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] right-[-5%] w-[400px] h-[400px] bg-indigo-100 rounded-full blur-[100px] opacity-50 dark:opacity-20 pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[350px] h-[350px] bg-rose-100 rounded-full blur-[80px] opacity-50 dark:opacity-10 pointer-events-none" />
      
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(id) => {
          setActiveTab(id);
          setView('HOME');
        }} 
        setView={setView} 
      />

      {/* Main Content */}
      <main className="main-content">
        {/* Top Header Bar */}
        <header className="top-header">
          <h1 className="header-title capitalize">
            {view === 'BOOKING' ? 'Find Specialist' : activeTab === 'dashboard' ? 'Nexacare360 Dashboard' : activeTab.replace('-', ' ')}
          </h1>
          <div className="header-actions md-visible">
            <div className="search-box">
              <Search className="search-icon" size={16} />
              <input 
                type="text" 
                placeholder="Search..." 
                className="search-control"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <ThemeToggle />
            <div className="relative">
              <button 
                className={`notification-btn ${showNotifTray ? 'active' : ''}`}
                onClick={() => setShowNotifTray(!showNotifTray)}
              >
                <Bell size={20} />
                {notifications.length > 0 && <span className="dot" />}
              </button>

              <AnimatePresence>
                {showNotifTray && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="notification-tray"
                  >
                    <div className="tray-header">
                      <h3>Notifications</h3>
                      <button onClick={() => setNotifications([])} className="clear-btn">Clear All</button>
                    </div>
                    <div className="tray-content custom-scrollbar">
                      {notifications.length === 0 ? (
                        <div className="empty-notif">
                          <Bell size={32} className="opacity-20" />
                          <p>No new notifications</p>
                        </div>
                      ) : (
                        notifications.map(notif => (
                          <div key={notif.id} className="notif-item">
                            <div className="notif-icon-small">
                              <Bell size={14} />
                            </div>
                            <div className="notif-text-small">
                              <p className="notif-title-small">{notif.title}</p>
                              <p className="notif-body-small">{notif.body}</p>
                              <span className="notif-time-small">{notif.time}</span>
                            </div>
                            <button onClick={() => removeNotif(notif.id)} className="remove-notif">
                              <X size={12} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button 
              className="user-nav-btn md-visible"
              onClick={() => setActiveTab('settings')}
            >
              <div className="avatar-small" />
              <ArrowRight size={16} />
            </button>
          </div>
        </header>

        <div className="content-wrapper scroll-container">
          <div className="container-inner">
            <AnimatePresence mode="wait">
              {renderContent()}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Global Toast for New Notifications */}
      <div className="toast-container">
        <AnimatePresence>
          {notifications.slice(0, 1).map(notif => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className="notification-toast"
            >
               <div className="toast-icon">
                 <Bell size={18} />
               </div>
               <div className="toast-content">
                 <p className="toast-title">{notif.title}</p>
                 <p className="toast-body">{notif.body}</p>
               </div>
               <button className="toast-close" onClick={() => removeNotif(notif.id)}>
                 <X size={14} />
               </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Floating Notification Box (Bottom Left) */}
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        className="floating-box"
      >
        <div className="notification-icon">
          <Bell size={20} color="#0f172a" />
        </div>
        <div className="notification-details">
          <p className="notif-label">Reminder</p>
          <p className="notif-body">3 Reschedule requests pending review.</p>
        </div>
        <div className="notif-action md-visible">
           <ArrowRight size={16} color="#64748b" />
        </div>
      </motion.div>

      {/* Mobile Navigation */}
      <nav className="mobile-nav">
        {NAV_ITEMS.slice(0, 4).map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setView('HOME');
              }}
              className={`mobile-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span>{item.label.split(' ')[0]}</span>
            </button>
          )
        })}
      </nav>
    </div>
  );
}

