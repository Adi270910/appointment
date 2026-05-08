import { useState } from 'react';
import { motion } from 'motion/react';
import { User, Bell, Shield, Wallet, Globe, Mail, Phone, MapPin, Camera } from 'lucide-react';

export const SettingsView = () => {
  const [profile, setProfile] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+91 98765 43210',
    address: '123, Green Valley, Bangalore, KA, India'
  });

  const [activeMenu, setActiveMenu] = useState('Overview');
  const [isEditing, setIsEditing] = useState(false);

  const sections = [
    { 
      title: 'Profile Information', 
      icon: User,
      items: [
        { label: 'Full Name', value: profile.name, key: 'name', type: 'text' },
        { label: 'Email Address', value: profile.email, key: 'email', type: 'email', icon: Mail },
        { label: 'Phone Number', value: profile.phone, key: 'phone', type: 'tel', icon: Phone },
        { label: 'Residential Address', value: profile.address, key: 'address', type: 'text', icon: MapPin },
      ]
    },
    {
      title: 'Security & Access',
      icon: Shield,
      items: [
        { label: 'Two-Factor Authentication', status: 'Enabled', active: true },
        { label: 'Password', value: '••••••••••••', type: 'password' },
        { label: 'Active Sessions', value: '2 Devices currently logged in' },
      ]
    },
    {
      title: 'Notification Settings',
      icon: Bell,
      items: [
        { label: 'Appointment Reminders', status: 'On', active: true },
        { label: 'SMS Notifications', status: 'On', active: true },
        { label: 'Email Reports', status: 'Off', active: false },
      ]
    }
  ];

  return (
    <div className="settings-view">
      <div className="view-header view-spacing">
        <div>
          <h2 className="header-title">Settings & Profile</h2>
          <p className="header-subtitle">Manage your account preferences, security, and notification settings.</p>
        </div>
        <button 
          className="btn-primary"
          onClick={() => {
            setIsEditing(false);
            window.dispatchEvent(new CustomEvent('add-notification', {
              detail: { title: 'Settings Saved', body: 'Your profile changes have been saved successfully.', id: Date.now() }
            }));
          }}
        >
          Save Changes
        </button>
      </div>

      <div className="grid grid-main gap-large">
        <div className="col-4">
           <div className="card profile-overview-card border-t-4 border-indigo-500 shadow-xl overflow-hidden relative">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full opacity-50 pointer-events-none" />
              <div className="profile-image-container relative z-10">
                <img 
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=120&h=120&auto=format&fit=crop" 
                  alt="Profile" 
                  className="profile-img border-4 border-white shadow-md"
                />
                <button className="btn-camera-upload hover:scale-110 transition-transform">
                  <Camera size={16} />
                </button>
              </div>
              <h3 className="doctor-name-lg mt-2 font-black">{profile.name}</h3>
              <p className="education-text font-bold text-indigo-500">Patient ID: P-1024</p>
              
              <div className="profile-menu">
                 <button onClick={() => setActiveMenu('Overview')} className={`nav-item full-justify ${activeMenu === 'Overview' ? 'active' : ''}`}>Account Overview</button>
                 <button onClick={() => setActiveMenu('Billing')} className={`nav-item full-justify ${activeMenu === 'Billing' ? 'active' : ''}`}>Billing History</button>
                 <button onClick={() => setActiveMenu('Preferences')} className={`nav-item full-justify ${activeMenu === 'Preferences' ? 'active' : ''}`}>Preferences</button>
              </div>
           </div>
        </div>

        <div className="col-8">
           <div className="settings-sections-list">
              {sections.map((section, idx) => (
                <motion.div 
                  key={section.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="card section-card"
                >
                  <div className="section-header">
                    <section.icon size={20} color="var(--primary)" />
                    <h3 className="section-title-text">{section.title}</h3>
                  </div>
                  
                  <div className="section-body">
                    {section.items.map((item, i) => (
                      <div key={i} className="settings-item">
                        <div className="item-info flex-1">
                          <p className="item-label">{item.label}</p>
                          {isEditing && item.key ? (
                            <input 
                              type={item.type} 
                              className="search-control w-full mt-1 border-indigo-200"
                              value={item.value}
                              onChange={(e) => setProfile(prev => ({ ...prev, [item.key]: e.target.value }))}
                            />
                          ) : (
                            <p className="item-value">{item.value || item.status}</p>
                          )}
                        </div>
                        {item.status ? (
                          <div className={`status-badge ${item.active ? 'COMPLETED' : 'SCHEDULED'} pointer-cursor`}>
                            {item.status}
                          </div>
                        ) : (
                          !isEditing && <button onClick={() => setIsEditing(true)} className="btn-outline btn-small-text ml-4">Edit</button>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};