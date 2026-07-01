import React, { useState } from 'react';
import CompareForm from './components/CompareForm';
import ResultViewer from './components/ResultViewer';

function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resultData, setResultData] = useState(null);

  const handleCompare = async (formData) => {
    setLoading(true);
    setError(null);
    setResultData(null);

    try {
      const response = await fetch('http://localhost:8000/api/compare', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Comparison failed');
      }

      const data = await response.json();
      setResultData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Visual QA Assistant</h1>
        <p>Pixel-perfect comparison for designers and developers.</p>
      </header>

      <main className="main-content">
        <div>
          <CompareForm onSubmit={handleCompare} loading={loading} />
          {error && (
            <div className="glass-panel" style={{ marginTop: '20px', padding: '15px', borderLeft: '4px solid var(--error-color)' }}>
              <strong style={{ color: 'var(--error-color)' }}>Error:</strong> {error}
            </div>
          )}
        </div>

        <div>
          {loading ? (
            <div className="glass-panel loader-container">
              <div className="spinner"></div>
              <p>Capturing screenshots and running pixel-by-pixel analysis...</p>
            </div>
          ) : resultData ? (
            <ResultViewer data={resultData} />
          ) : (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <p>Submit a reference and candidate design to see the visual QA report.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
