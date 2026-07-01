import React, { useState } from 'react';
import { UploadCloud, Link as LinkIcon } from 'lucide-react';

export default function CompareForm({ onSubmit, loading }) {
  const [refType, setRefType] = useState('url');
  const [candType, setCandType] = useState('url');

  const [refUrl, setRefUrl] = useState('');
  const [candUrl, setCandUrl] = useState('');
  const [refFile, setRefFile] = useState(null);
  const [candFile, setCandFile] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    
    if (refType === 'url') formData.append('ref_url', refUrl);
    else if (refFile) formData.append('ref_image', refFile);

    if (candType === 'url') formData.append('cand_url', candUrl);
    else if (candFile) formData.append('cand_image', candFile);

    onSubmit(formData);
  };

  const handleFile = (setter) => (e) => {
    if (e.target.files && e.target.files[0]) {
      setter(e.target.files[0]);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '30px' }}>
      <h2 style={{ marginBottom: '20px' }}>Start Comparison</h2>
      <form onSubmit={handleSubmit}>
        
        {/* Reference Input */}
        <div style={{ marginBottom: '30px' }}>
          <h3>Reference Design (Expected)</h3>
          <div style={{ display: 'flex', gap: '10px', margin: '10px 0' }}>
            <button type="button" className={`btn ${refType === 'url' ? 'btn-primary' : ''}`} onClick={() => setRefType('url')}>
              <LinkIcon size={16}/> URL
            </button>
            <button type="button" className={`btn ${refType === 'file' ? 'btn-primary' : ''}`} onClick={() => setRefType('file')}>
              <UploadCloud size={16}/> File
            </button>
          </div>
          
          {refType === 'url' ? (
            <div className="input-group">
              <input type="url" className="input-field" placeholder="https://example.com" value={refUrl} onChange={e => setRefUrl(e.target.value)} required />
            </div>
          ) : (
            <label className="file-upload" style={{ display: 'block' }}>
              <input type="file" accept="image/*" onChange={handleFile(setRefFile)} required />
              {refFile ? refFile.name : 'Click to upload Reference Image'}
            </label>
          )}
        </div>

        {/* Candidate Input */}
        <div style={{ marginBottom: '30px' }}>
          <h3>Candidate Design (Implementation)</h3>
          <div style={{ display: 'flex', gap: '10px', margin: '10px 0' }}>
            <button type="button" className={`btn ${candType === 'url' ? 'btn-primary' : ''}`} onClick={() => setCandType('url')}>
              <LinkIcon size={16}/> URL
            </button>
            <button type="button" className={`btn ${candType === 'file' ? 'btn-primary' : ''}`} onClick={() => setCandType('file')}>
              <UploadCloud size={16}/> File
            </button>
          </div>
          
          {candType === 'url' ? (
            <div className="input-group">
              <input type="url" className="input-field" placeholder="http://localhost:3000" value={candUrl} onChange={e => setCandUrl(e.target.value)} required />
            </div>
          ) : (
            <label className="file-upload" style={{ display: 'block' }}>
              <input type="file" accept="image/*" onChange={handleFile(setCandFile)} required />
              {candFile ? candFile.name : 'Click to upload Candidate Image'}
            </label>
          )}
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
          {loading ? 'Analyzing...' : 'Run Visual QA'}
        </button>
      </form>
    </div>
  );
}
