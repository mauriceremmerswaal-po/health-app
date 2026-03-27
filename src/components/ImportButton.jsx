import { useRef, useState } from 'react'
import { Upload, CheckCircle, XCircle, Loader } from 'lucide-react'
import { useHealth } from '../context/HealthContext'

export default function ImportButton({ compact = false }) {
  const fileInputRef = useRef(null)
  const { importHealthData, importStatus, importSummary } = useHealth()
  const [dragOver, setDragOver] = useState(false)

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    processFile(file)
    // Reset input so same file can be re-imported
    e.target.value = ''
  }

  const processFile = (file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result)
        importHealthData(json)
      } catch {
        importHealthData(null) // will trigger error
      }
    }
    reader.readAsText(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => setDragOver(false)

  if (compact) {
    return (
      <div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
          disabled={importStatus === 'loading'}
        >
          {importStatus === 'loading' ? (
            <Loader size={15} className="animate-spin" />
          ) : (
            <Upload size={15} />
          )}
          Apple Health importeren
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          relative cursor-pointer border-2 border-dashed rounded-2xl p-6 text-center transition-all
          ${dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50/30'}
        `}
      >
        <div className="flex flex-col items-center gap-3">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${dragOver ? 'bg-blue-100' : 'bg-gray-100'}`}>
            {importStatus === 'loading' ? (
              <Loader size={24} className="text-blue-500 animate-spin" />
            ) : importStatus === 'success' ? (
              <CheckCircle size={24} className="text-green-500" />
            ) : importStatus === 'error' ? (
              <XCircle size={24} className="text-red-500" />
            ) : (
              <Upload size={24} className={dragOver ? 'text-blue-500' : 'text-gray-400'} />
            )}
          </div>

          <div>
            <p className="text-sm font-bold text-gray-700">
              {importStatus === 'loading'
                ? 'Importeren...'
                : importStatus === 'success'
                ? 'Succesvol geïmporteerd!'
                : importStatus === 'error'
                ? 'Import mislukt'
                : 'Apple Health importeren'}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {importStatus === 'success'
                ? 'Dashboard bijgewerkt met jouw data'
                : importStatus === 'error'
                ? 'Controleer het JSON-bestand en probeer opnieuw'
                : 'Tik om een JSON-bestand te kiezen of sleep het hierheen'}
            </p>
          </div>

          {importStatus !== 'loading' && importStatus !== 'success' && importStatus !== 'error' && (
            <span className="inline-flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors">
              <Upload size={12} />
              Bestand kiezen
            </span>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Import summary */}
      {importStatus === 'success' && importSummary.length > 0 && (
        <div className="bg-green-50 border border-green-100 rounded-xl p-3">
          <p className="text-xs font-bold text-green-700 mb-2">Geïmporteerde gegevens:</p>
          <div className="flex flex-wrap gap-1.5">
            {importSummary.map((item) => (
              <span key={item} className="text-[11px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Format hint */}
      <div className="bg-gray-50 rounded-xl p-3">
        <p className="text-[11px] font-bold text-gray-500 mb-1">Ondersteund formaat:</p>
        <p className="text-[11px] text-gray-400 font-mono">
          Apple Health export JSON (via Health Auto Export app)
        </p>
      </div>
    </div>
  )
}
