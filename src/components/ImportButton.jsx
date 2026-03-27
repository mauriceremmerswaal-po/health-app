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

  return (
    <div className="flex items-center gap-3">
      {importedAt && (
        <div className="text-right">
          <p className="text-xs" style={{ color: '#64748b' }}>Laatste import</p>
          <p className="text-xs font-medium" style={{ color: '#94a3b8' }}>{importedAt}</p>
        </div>
      )}

      {status === 'success' && (
        <div className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg" style={{ background: '#052e16', color: '#10b981' }}>
          <CheckCircle size={13} />
          Geïmporteerd
        </div>
      )}

      {status === 'error' && (
        <div className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg" style={{ background: '#450a0a', color: '#ef4444' }}>
          <AlertCircle size={13} />
          Fout bij importeren
        </div>
      )}

      <button
        onClick={() => fileRef.current?.click()}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
        style={{ background: '#1e2130', color: '#f1f5f9', border: '1px solid #2d3148' }}
        onMouseEnter={(e) => (e.currentTarget.style.background = '#252840')}
        onMouseLeave={(e) => (e.currentTarget.style.background = '#1e2130')}
      >
        <Upload size={15} />
        JSON importeren
      </button>

      <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleFile} />
    </div>
  );
}
