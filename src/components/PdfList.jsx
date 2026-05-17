import React from 'react';
import { FileText, Download, Clock } from 'lucide-react';

const PdfList = ({ files, loading }) => {
  const handleDownload = (id, filename) => {
    // Navigate to the download endpoint
    window.location.href = `/api/download?id=${id}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div>
        <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem', fontWeight: 600 }}>Your Documents</h2>
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          Loading files...
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem', fontWeight: 600 }}>Your Documents</h2>
      
      {(!files || files.length === 0) ? (
        <div style={{ padding: '3rem 2rem', textAlign: 'center', color: 'var(--text-secondary)', background: 'rgba(15, 23, 42, 0.4)', borderRadius: 'var(--radius)', border: '1px dashed var(--border-color)' }}>
          <FileText size={48} style={{ opacity: 0.2, marginBottom: '1rem', margin: '0 auto' }} />
          <div>No documents uploaded yet.</div>
        </div>
      ) : (
        <ul className="file-list">
          {files.map((file) => (
            <li key={file._id} className="file-item">
              <div className="file-info">
                <FileText className="file-icon" size={24} />
                <div>
                  <div className="file-name">{file.filename}</div>
                  <div className="file-meta">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} /> {formatDate(file.uploadDate)}
                    </span>
                    <span style={{ margin: '0 8px' }}>•</span>
                    <span>{(file.length / 1024 / 1024).toFixed(2)} MB</span>
                  </div>
                </div>
              </div>
              <button 
                className="btn" 
                onClick={() => handleDownload(file._id, file.filename)}
                title="Download"
              >
                <Download size={16} />
                <span>Download</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PdfList;
