import { useRef, useState } from 'react';
import { Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { useHealth } from '../context/HealthContext';

export default function ImportButton() {
  const { data, importFromFile } = useHealth();
  const fileRef = useRef(null);
  const [status, setStatus] = useState(null); // null | 'success' | 'error'

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = JSON.parse(ev.target.result);
        importFromFile(json);
        setStatus('success');
        setTimeout(() => setStatus(null), 4000);
      } catch {
        setStatus('error');
        setTimeout(() => setStatus(null), 3000);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  const importedAt = data.importedAt
    ? new Intl.DateTimeFormat('nl-NL', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(data.importedAt))
    : null;

  const noData = !data.importedAt;

  return (
    <div className="flex items-center gap-3">
      {importedAt && (
        <div className="hidden sm:block text-right">
          <p className="text-xs" style={{ color: '#64748b' }}>Laatste import</p>
          <p className="text-xs font-medium" style={{ color: '#94a3b8' }}>{importedAt}</p>
        </div>
      )}

      {status === 'success' && (
        <div className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg" style={{ background: '#052e16', color: '#10b981' }}>
          <CheckCircle size={13} />
          <span className="hidden sm:inline">Geïmporteerd</span>
        </div>
      )}

      {status === 'error' && (
        <div className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg" style={{ background: '#450a0a', color: '#ef4444' }}>
          <AlertCircle size={13} />
          <span className="hidden sm:inline">Fout bij importeren</span>
        </div>
      )}

      <button
        onClick={() => fileRef.current?.click()}
        className="relative flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg text-sm font-medium transition-all"
        style={{
          background: noData ? '#052e16' : '#1e2130',
          color: noData ? '#10b981' : '#f1f5f9',
          border: noData ? '1px solid #10b981' : '1px solid #2d3148',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = noData ? '#064e3b' : '#252840')}
        onMouseLeave={(e) => (e.currentTarget.style.background = noData ? '#052e16' : '#1e2130')}
      >
        {noData && (
          <span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{
              background: '#10b981',
              boxShadow: '0 0 6px #10b981',
              animation: 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
            }}
          />
        )}
        {!noData && <Upload size={15} />}
        <span className="hidden md:inline">📥 Importeer Health Data</span>
        <span className="inline md:hidden">Import</span>
      </button>

      <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleFile} />
    </div>
  );
}
