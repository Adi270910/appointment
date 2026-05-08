import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { ListOrdered, Clock, Activity, User, ArrowRight, MessageSquare, AlertCircle } from 'lucide-react';

export const QueueView = ({ searchQuery = '' }) => {
  const [queueItems, setQueueItems] = useState([
    { id: 'Q-041', name: 'Arjun Mehta', type: 'General Checkup', waitTime: '0 mins', status: 'In Consultation', color: 'bg-emerald-500' },
    { id: 'Q-042', name: 'Sana Khan', type: 'Pediatric Care', waitTime: '5 mins', status: 'Calling', color: 'bg-indigo-500', calling: true },
    { id: 'Q-043', name: 'Rahul Deshmukh', type: 'Orthopaedic', waitTime: '15 mins', status: 'Waiting', color: 'bg-amber-500' },
    { id: 'Q-044', name: 'Deepika Roy', type: 'Routine Lab Work', waitTime: '25 mins', status: 'Waiting', color: 'bg-slate-400' },
    { id: 'Q-045', name: 'Aditya Verma', type: 'Follow-up', waitTime: '40 mins', status: 'Waiting', color: 'bg-slate-400' },
  ]);

  const filteredQueue = useMemo(() => {
    if (!searchQuery) return queueItems;
    return queueItems.filter(item => 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [queueItems, searchQuery]);

  const handleAction = (item, action) => {
    window.dispatchEvent(new CustomEvent('add-notification', {
      detail: { 
        title: action, 
        body: `Request for ${item.name} (${item.id}) has been sent to the desk.`, 
        id: Date.now() 
      }
    }));
  };

  return (
    <div className="appointments-view">
      <div className="view-header">
        <div>
          <h2 className="header-title">Live Hospital Queue</h2>
          <p className="header-subtitle">Real-time status of current hospital appointments and flow.</p>
        </div>
        <div className="header-actions">
           <div className="queue-stat-badge">
             Avg. Wait: 18 mins
           </div>
        </div>
      </div>

      <div className="appointments-grid">
        {filteredQueue.length > 0 ? (
          filteredQueue.map((item, i) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              key={item.id}
              className={`appointment-row-card ${item.calling ? 'active-queue-row' : ''}`}
            >
              <div className="card-inner">
                <div className={`status-strip ${item.calling ? 'bg-indigo-500' : item.color || 'bg-slate-200'}`} />
                <div className="card-content">
                  <div className="doctor-section">
                    <div className="doctor-icon">
                      <User size={24} />
                    </div>
                    <div className="doctor-info">
                      <h4 className="doctor-name">{item.name}</h4>
                      <p className="specialty-label">{item.type}</p>
                    </div>
                  </div>

                  <div className="details-section">
                    <div className="detail-item">
                      <ListOrdered size={14} className="detail-icon" />
                      <div className="detail-text">
                        <p className="label">Queue ID</p>
                        <p className="value-bold">{item.id}</p>
                      </div>
                    </div>
                    <div className="detail-item">
                      <Clock size={14} className="detail-icon" />
                      <div className="detail-text">
                        <p className="label">Wait Time</p>
                        <p className="value">{item.waitTime}</p>
                      </div>
                    </div>
                  </div>

                  <div className="actions-section">
                    <button 
                      onClick={() => handleAction(item, 'Status Update')}
                      className="btn-icon p-2 hover:bg-slate-100 rounded-full"
                      title="Request Update"
                    >
                      <MessageSquare size={16} />
                    </button>
                    <button 
                      onClick={() => handleAction(item, 'Report Delay')}
                      className="btn-icon p-2 hover:bg-rose-50 hover:text-rose-600 rounded-full"
                      title="Report Long Delay"
                    >
                      <AlertCircle size={16} />
                    </button>
                    <div className={`status-badge ${item.calling ? 'SCHEDULED' : item.status === 'In Consultation' ? 'COMPLETED' : ''}`}>
                      {item.calling && <Activity size={12} className="animate-pulse" />}
                      {item.status}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="empty-state card">
            <User size={48} className="opacity-20 mb-4" />
            <p className="font-bold text-slate-400">No patients found in queue.</p>
          </div>
        )}
      </div>
    </div>
  );
};