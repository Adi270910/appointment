import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Calendar, 
  ListOrdered, 
  Activity, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  HeartPulse,
  Bell,
  ArrowRight
} from 'lucide-react';

export const Dashboard = ({ appointments, onBookClick, searchQuery = '' }) => {
  const [pageIndex, setPageIndex] = useState(0);
  
  const filteredAppointments = useMemo(() => {
    if (!searchQuery) return appointments;
    return appointments.filter(apt => 
      apt.doctorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.doctorSpecialty?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.reason?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [appointments, searchQuery]);

  const stats = [
    { label: 'Upcoming', value: appointments.filter(a => a.status === 'SCHEDULED').length.toString(), icon: Calendar, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Active Queue', value: '08', icon: ListOrdered, className: 'active-users' },
    { label: 'Now Calling', value: 'T-042', icon: Activity, isSpecial: true },
    { label: 'Cancellations', value: '02', icon: HeartPulse, className: 'revenue' },
  ];

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h2 className="header-title">Nexacare360 Dashboard</h2>
          <p className="header-subtitle">Welcome back, John! You have <span className="font-bold text-indigo-600">{appointments.length}</span> appointments scheduled for today.</p>
        </div>
        <button 
          onClick={onBookClick}
          className="btn-primary"
        >
          <Plus size={16} />
          Book New Appointment
        </button>
      </header>

      <div className="grid grid-4">
        {stats.map((stat, i) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label}
            className={`card stat-card ${stat.isSpecial ? 'special' : ''} ${stat.className || ''}`}
          >
            <p className="stat-label">
              {stat.label}
            </p>
            <h3 className="stat-value">
              {stat.value}
            </h3>
            <p className="stat-sub">
              {i === 0 ? "+2 since morning" : i === 1 ? "Estimated wait: 45m" : i === 2 ? "Patient: Martha S." : "-5% vs yesterday"}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-main">
        <div className="col-8">
          <div className="card schedule-container">
            <div className="schedule-header">
              <h2 className="card-title">Doctor Schedule</h2>
              <div className="pagination">
                <button 
                  className="btn-icon" 
                  onClick={() => setPageIndex(prev => Math.max(0, prev - 1))}
                  disabled={pageIndex === 0}
                >
                  <ChevronLeft size={20} />
                </button>
                <span className="pagination-text">Week {pageIndex + 42} (Oct {12 + pageIndex*7} - Oct {18 + pageIndex*7})</span>
                <button 
                  className="btn-icon"
                  onClick={() => setPageIndex(prev => prev + 1)}
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
            
            <div className="schedule-body">
              {filteredAppointments.length > 0 ? (
                <div className="appointment-list">
                  {filteredAppointments.map((apt) => (
                    <div key={apt.id} className="appointment-item">
                      <div className="appointment-time">
                        <p className="time-text">{apt.time}</p>
                      </div>
                      <div className="appointment-card">
                        <h4 className="doctor-name">{apt.doctorName}</h4>
                        <p className="reason-text">{apt.reason || 'General Consultation'}</p>
                        <div className="card-footer">
                          <span className="token-text">Token #{apt.token}</span>
                          <span className="type-text">{apt.type}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <Calendar size={48} className="empty-icon" />
                  <p>No scheduled tasks for today</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-4">
          <div className="card queue-container">
            <div className="schedule-header">
              <h2 className="card-title">Today's Queue</h2>
            </div>
            <div className="queue-body">
              {[
                { name: 'Sarah Jenkins', type: 'General Checkup', status: 'Waiting' },
                { name: 'Robert Pattinson', type: 'Post-op Review', status: 'Calling', active: true },
                { name: 'James Moriarty', type: 'Consultation', status: 'Delayed', delayed: true },
                { name: 'Emily Blunt', type: 'Routine Lab Work', status: 'Waiting' }
              ].map((patient, i) => (
                <div key={i} className={`queue-item ${patient.active ? 'active' : ''}`}>
                  <div className="patient-info">
                    <span className={`queue-number ${patient.active ? 'active' : ''}`}>
                      0{i+5}
                    </span>
                    <div className="info-text">
                      <p className="patient-name">{patient.name}</p>
                      <p className="visit-type">{patient.type}</p>
                    </div>
                  </div>
                  <span className={`badge ${patient.active ? 'badge-primary' : patient.delayed ? 'badge-muted' : 'badge-success'}`}>
                    {patient.status}
                  </span>
                </div>
              ))}
            </div>
            <div className="queue-footer">
              <button 
                className="btn-full-queue"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('add-notification', {
                    detail: { title: 'Queue Management', body: 'Full queue view launched. Real-time updates active.', id: Date.now() }
                  }));
                }}
              >
                Manage Full Queue
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};