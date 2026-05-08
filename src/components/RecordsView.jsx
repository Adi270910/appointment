import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { FileText, Download, Filter, Search, Calendar, User } from 'lucide-react';

export const RecordsView = ({ searchQuery = '' }) => {
  const [records, setRecords] = useState([
    { id: 'REC-001', title: 'Blood Report - Annual Checkup', date: 'Oct 10, 2023', size: '2.4 MB', type: 'PDF', doctor: 'Dr. Vikram Malhotra' },
    { id: 'REC-002', title: 'MRI Scan - Brain & Spine', date: 'Sep 15, 2023', size: '12.8 MB', type: 'DICOM', doctor: 'Dr. Vikram Malhotra' },
    { id: 'REC-003', title: 'Cardiology Assessment', date: 'Aug 22, 2023', size: '1.1 MB', type: 'PDF', doctor: 'Dr. Ananya Sharma' },
    { id: 'REC-004', title: 'Prescription - Migraine Blockers', date: 'Aug 05, 2023', size: '0.4 MB', type: 'PDF', doctor: 'Dr. Ananya Sharma' },
  ]);

  const [filterType, setFilterType] = useState('All');

  const [isDragging, setIsDragging] = useState(false);

  const filteredRecords = useMemo(() => {
    return records.filter(record => {
      const matchesSearch = !searchQuery || 
        record.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.doctor.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesFilter = filterType === 'All' || record.type === filterType;
      
      return matchesSearch && matchesFilter;
    });
  }, [records, searchQuery, filterType]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleUpload({ target: { files } });
    }
  };

  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const newRecord = {
      id: `REC-${Math.floor(100 + Math.random() * 900)}`,
      title: file.name.split('.').slice(0, -1).join('.') || file.name,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
      type: file.name.split('.').pop()?.toUpperCase() || 'FILE',
      doctor: 'Personal Upload'
    };
    
    setRecords(prev => [newRecord, ...prev]);
    
    window.dispatchEvent(new CustomEvent('add-notification', {
      detail: { title: 'File Uploaded', body: `"${file.name}" has been added to your records.`, id: Date.now() }
    }));
    
    // Reset input if it exists
    if (event.target && 'value' in event.target) {
      event.target.value = '';
    }
  };

  const handleDownload = (record) => {
    // Simulate finding the file and preparing download
    const event = new CustomEvent('add-notification', {
      detail: {
        title: 'Downloading Record',
        body: `${record.title} is being downloaded...`,
        id: Date.now()
      }
    });
    window.dispatchEvent(event);

    // Mock download behavior
    setTimeout(() => {
      const finishEvent = new CustomEvent('add-notification', {
        detail: {
          title: 'Download Complete',
          body: `${record.title} saved successfully.`,
          id: Date.now()
        }
      });
      window.dispatchEvent(finishEvent);
    }, 2000);
  };

  return (
    <div 
      className={`records-view relative ${isDragging ? 'dragging-active' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="view-header">
        <div>
          <h2 className="header-title">Medical Records</h2>
          <p className="header-subtitle">Secure access to your medical history, reports, and prescriptions.</p>
        </div>
        <div className="header-actions">
           <div className="hidden lg:flex flex-col items-end mr-4 text-right">
             <p className="text-[10px] font-black uppercase text-indigo-400">Cloud Storage</p>
             <div className="w-32 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
               <div 
                 className="h-full bg-indigo-500 transition-all duration-1000" 
                 style={{ width: `${Math.min(95, (records.reduce((acc, r) => acc + parseFloat(r.size), 0) / 50) * 100)}%` }}
               />
             </div>
             <p className="text-[10px] text-slate-400 mt-1">{records.length} Documents • {records.reduce((acc, r) => acc + parseFloat(r.size), 0).toFixed(1)}MB / 50MB</p>
           </div>
           <select 
             className="btn-outline px-4 py-2 rounded-md font-bold text-xs"
             value={filterType}
             onChange={(e) => setFilterType(e.target.value)}
           >
             <option value="All">All Types</option>
             <option value="PDF">PDF Reports</option>
             <option value="DICOM">DICOM Scans</option>
           </select>
           <input 
             type="file" 
             id="record-upload" 
             className="hidden" 
             onChange={handleUpload}
             accept=".pdf,.doc,.docx,.jpg,.png,.dicom"
           />
           <label 
             htmlFor="record-upload"
             className="btn-primary cursor-pointer inline-flex items-center"
           >
             Upload New
           </label>
        </div>
      </div>

      {isDragging && (
        <div className="absolute inset-0 bg-indigo-50/80 backdrop-blur-sm z-50 flex items-center justify-center border-4 border-dashed border-indigo-400 rounded-2xl m-4 pointer-events-none">
          <div className="text-center">
            <Download size={48} className="mx-auto text-indigo-500 mb-4 animate-bounce" />
            <h3 className="text-2xl font-black text-indigo-700">Drop files to upload</h3>
            <p className="text-indigo-500 font-bold">PDF, Images, or Reports</p>
          </div>
        </div>
      )}

      <div className="appointments-grid">
        {filteredRecords.length > 0 ? (
          filteredRecords.map((record, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={record.id}
              className="appointment-row-card"
            >
            <div className="card-inner">
              <div className={`status-strip ${
                record.title.includes('Blood') ? 'bg-rose-500' :
                record.title.includes('MRI') ? 'bg-indigo-500' :
                record.title.includes('Cardiology') ? 'bg-amber-500' :
                'bg-emerald-500'
              }`} />
              <div className="card-content">
                <div className="doctor-section">
                  <div className={`doctor-icon ${
                    record.title.includes('Blood') ? 'bg-rose-50 text-rose-500' :
                    record.title.includes('MRI') ? 'bg-indigo-50 text-indigo-500' :
                    record.title.includes('Cardiology') ? 'bg-amber-50 text-amber-500' :
                    'bg-emerald-50 text-emerald-500'
                  }`}>
                    <FileText size={24} />
                  </div>
                  <div className="doctor-info">
                    <h4 className="doctor-name">{record.title}</h4>
                    <p className="record-meta">{record.type} Report • {record.size}</p>
                  </div>
                </div>

                <div className="details-section">
                  <div className="detail-item">
                    <Calendar size={14} className="detail-icon" />
                    <div className="detail-text">
                      <p className="label">Date</p>
                      <p className="value">{record.date}</p>
                    </div>
                  </div>
                  <div className="detail-item md-visible">
                    <User size={14} className="detail-icon" />
                    <div className="detail-text">
                      <p className="label">Issued By</p>
                      <p className="value">{record.doctor}</p>
                    </div>
                  </div>
                </div>

                <div className="actions-section">
                  <button 
                    className="btn-download"
                    onClick={() => handleDownload(record)}
                  >
                    <Download size={14} /> Download
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))
        ) : (
          <div className="empty-state card">
            <FileText size={48} className="opacity-20 mb-4" />
            <p className="font-bold text-slate-400">No records match your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
