import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { FileText, Trash2, Clock, Download, Plus } from 'lucide-react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://agent-research-api-00ho.onrender.com'
).replace(/\/+$/, '');

export default function Dashboard() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/auth');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/research/history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        localStorage.removeItem('token');
        navigate('/auth');
        return;
      }
      const data = await res.json();
      setReports(data);
      if (data.length > 0 && !selected) setSelected(data[0]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id) => {
    const token = localStorage.getItem('token');
    await fetch(`${API_BASE}/api/research/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const updated = reports.filter((r) => r.id !== id);
    setReports(updated);
    if (selected?.id === id) setSelected(updated[0] || null);
  };

  const handleDownload = (rep) => {
    const blob = new Blob([rep.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rep.topic.replace(/\s+/g, '_').toLowerCase()}_report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F1F4F4] py-6 sm:py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-widest uppercase text-teal-600 mb-1">
              SAVED ARCHIVE
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-950">Your Research Reports</h1>
          </div>
          <button
            onClick={() => navigate('/workspace')}
            className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 rounded-md text-sm font-semibold transition cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> New Research
          </button>
        </div>

        {loading ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center text-sm text-gray-500">
            Loading your saved reports...
          </div>
        ) : reports.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-700 font-semibold mb-1">No reports yet</p>
            <p className="text-sm text-gray-500 mb-5">Generate your first multi-agent research report in the Workspace.</p>
            <button
              onClick={() => navigate('/workspace')}
              className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-md text-sm font-semibold cursor-pointer"
            >
              Go to Workspace
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6 min-w-0">
            {/* Left Sidebar: Report List */}
            <div className="space-y-3 min-w-0">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  onClick={() => setSelected(rep)}
                  className={`bg-white border rounded-lg p-4 cursor-pointer transition ${
                    selected?.id === rep.id ? 'border-teal-600 ring-1 ring-teal-600/30' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-gray-900 line-clamp-2 break-words">{rep.topic}</h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(rep.id);
                      }}
                      className="text-gray-400 hover:text-red-600 p-1 cursor-pointer shrink-0"
                      title="Delete report"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-2">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{new Date(rep.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Right Panel: Selected Report Viewer */}
            <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden min-w-0">
              {selected && (
                <>
                  <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 bg-gray-50 border-b border-gray-200">
                    <h2 className="text-sm font-bold text-gray-900 truncate">{selected.topic}</h2>
                    <button
                      onClick={() => handleDownload(selected)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white border border-gray-300 hover:border-teal-600 hover:text-teal-600 text-gray-700 px-3 py-1.5 rounded-md transition cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" /> Download .md
                    </button>
                  </div>
                  <div className="p-4 sm:p-6 max-h-[70vh] overflow-auto">
                    <ReactMarkdown
                      components={{
                        h1: ({ ...props }) => <h1 className="text-xl font-bold text-gray-950 mb-4 pb-2 border-b border-gray-200 break-words" {...props} />,
                        h2: ({ ...props }) => <h2 className="text-base font-bold text-gray-900 mt-5 mb-2 break-words" {...props} />,
                        p: ({ ...props }) => <p className="text-sm text-gray-700 mb-3 leading-relaxed break-words" {...props} />,
                        ul: ({ ...props }) => <ul className="list-disc pl-5 space-y-1 mb-3 text-sm text-gray-700" {...props} />,
                        a: ({ ...props }) => <a className="text-teal-600 hover:underline font-medium break-all" target="_blank" rel="noreferrer" {...props} />,
                      }}
                    >
                      {selected.content}
                    </ReactMarkdown>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}