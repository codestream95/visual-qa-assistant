import { useState } from 'react';
import PropTypes from 'prop-types';
import { Download } from 'lucide-react';

export default function ResultViewer({ data }) {
  const [activeTab, setActiveTab] = useState('side_by_side');

  if (!data) return null;

  const severityClass = 
    data.severity === 'Minor' ? 'badge-minor' :
    data.severity === 'Moderate' ? 'badge-moderate' :
    data.severity === 'Major' ? 'badge-major' : 'badge-none';

  const handleDownload = () => {
    const base64Data = data.images[activeTab];
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${base64Data}`;
    link.download = `${activeTab}_qa_result.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="glass-panel" style={{ padding: '30px' }}>
      <h2>Analysis Results</h2>
      
      {/* Summary Stats */}
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>
        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '15px 20px', borderRadius: '8px', flex: '1 1 200px' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Difference Score</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{data.difference_score}</div>
        </div>
        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '15px 20px', borderRadius: '8px', flex: '1 1 200px' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Total Mismatches</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{data.total_mismatches.toLocaleString()} px</div>
        </div>
        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '15px 20px', borderRadius: '8px', flex: '1 1 200px' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Severity</div>
          <div style={{ marginTop: '5px' }}>
            <span className={`badge ${severityClass}`}>{data.severity}</span>
          </div>
        </div>
      </div>

      {/* Image Gallery */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className={`btn ${activeTab === 'side_by_side' ? 'btn-primary' : ''}`} onClick={() => setActiveTab('side_by_side')}>Side by Side</button>
            <button className={`btn ${activeTab === 'diff_highlight' ? 'btn-primary' : ''}`} onClick={() => setActiveTab('diff_highlight')}>Diff Highlight</button>
            <button className={`btn ${activeTab === 'annotated_issues' ? 'btn-primary' : ''}`} onClick={() => setActiveTab('annotated_issues')}>Annotated Issues</button>
          </div>
          
          <button className="btn" onClick={handleDownload} title="Download Current Image">
            <Download size={18} /> Download
          </button>
        </div>
        
        <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '8px', overflow: 'auto', maxHeight: '600px', border: '1px solid var(--border-color)' }}>
          <img 
            src={`data:image/png;base64,${data.images[activeTab]}`} 
            alt={activeTab} 
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>
      </div>

      {/* Issues List */}
      <div>
        <h3>Detailed Findings ({data.issues.length})</h3>
        {data.issues.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', marginTop: '10px' }}>No specific issues identified.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '15px' }}>
            {data.issues.map((issue, idx) => (
              <div key={idx} style={{ background: 'rgba(0,0,0,0.2)', borderLeft: '4px solid var(--accent-glow)', padding: '15px', borderRadius: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong style={{ textTransform: 'capitalize' }}>{issue.type}</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{issue.location}</span>
                </div>
                <p style={{ margin: '0 0 5px 0', fontSize: '0.95rem' }}>{issue.description}</p>
                <div style={{ fontSize: '0.85rem', color: 'var(--accent-glow)' }}>
                  <strong>Fix:</strong> {issue.suggestion}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

ResultViewer.propTypes = {
  data: PropTypes.shape({
    severity: PropTypes.string,
    difference_score: PropTypes.number,
    total_mismatches: PropTypes.number,
    images: PropTypes.object,
    issues: PropTypes.array,
  }),
};
