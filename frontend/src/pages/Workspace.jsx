import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import {
  Search,
  Globe,
  FileText,
  CheckCircle2,
  Loader2,
  Download,
  ExternalLink,
  AlertCircle,
  Sparkles,
  Coins,
  X,
} from 'lucide-react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://agent-research-api-00ho.onrender.com'
).replace(/\/+$/, '');

export default function Workspace() {
  const navigate = useNavigate();
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Agent statuses: 'idle' | 'running' | 'done'
  const [plannerStatus, setPlannerStatus] = useState('idle');
  const [queries, setQueries] = useState([]);
  const [researcherStatus, setResearcherStatus] = useState('idle');
  const [sourcesCount, setSourcesCount] = useState(0);
  const [writerStatus, setWriterStatus] = useState('idle');

  const [report, setReport] = useState(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [tokenInfo, setTokenInfo] = useState({ balance: 0, required: 100 });

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/auth');
    }
  }, [navigate]);

  const dispatchBalanceUpdate = (tokenBalance) => {
    if (typeof tokenBalance !== 'number') return;
    const cached = JSON.parse(localStorage.getItem('user') || 'null');
    if (cached) {
      localStorage.setItem('user', JSON.stringify({ ...cached, token_balance: tokenBalance }));
    }
    window.dispatchEvent(
      new CustomEvent('token-balance-updated', { detail: { token_balance: tokenBalance } })
    );
  };

  const refreshBalanceFromServer = async (authToken) => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      localStorage.setItem('user', JSON.stringify(data));
      dispatchBalanceUpdate(data.token_balance);
    } catch {
      // Keep UI responsive on transient errors
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError('');
    setShowUpgradeModal(false);
    setReport(null);
    setPlannerStatus('idle');
    setQueries([]);
    setResearcherStatus('idle');
    setSourcesCount(0);
    setWriterStatus('idle');

    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`${API_BASE}/api/research/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ topic }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('token');
          navigate('/auth');
          return;
        }
        if (response.status === 402) {
          let detail = {};
          try {
            const errJson = await response.json();
            detail = errJson?.detail || {};
          } catch {
            detail = {};
          }
          setTokenInfo({
            balance: detail.balance ?? 0,
            required: detail.required ?? 100,
          });
          dispatchBalanceUpdate(detail.balance ?? 0);
          setShowUpgradeModal(true);
          return;
        }
        throw new Error('Failed to start research pipeline. Check your Gemini API key in backend/.env');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));

            if (data.step === 'planner') {
              setPlannerStatus(data.status);
              if (data.queries) setQueries(data.queries);
            } else if (data.step === 'researcher') {
              setResearcherStatus(data.status);
              if (data.sources_count !== undefined) setSourcesCount(data.sources_count);
            } else if (data.step === 'writer') {
              setWriterStatus(data.status);
            } else if (data.step === 'done') {
              setWriterStatus('done');
              setReport(data);
              dispatchBalanceUpdate(data.token_balance);
            } else if (data.step === 'error') {
              setError(data.message || 'Research failed.');
              if (data.refunded) {
                await refreshBalanceFromServer(token);
              }
            }
          }
        }
      }
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!report) return;
    const blob = new Blob([report.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.topic.replace(/\s+/g, '_').toLowerCase()}_report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderStatusIcon = (status) => {
    if (status === 'running') return <Loader2 className="w-4 h-4 text-teal-600 animate-spin" />;
    if (status === 'done') return <CheckCircle2 className="w-4 h-4 text-teal-600" />;
    return <span className="w-2.5 h-2.5 rounded-full bg-gray-300 inline-block" />;
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F1F4F4] py-6 sm:py-10 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto min-w-0">
        {/* Header & Search Box */}
        <div className="bg-white border border-gray-200 rounded-lg p-5 sm:p-8 shadow-sm mb-6">
          <p className="text-xs font-bold tracking-widest uppercase text-teal-600 mb-2">
            RESEARCH WORKSPACE
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-950 mb-2">
            Start a new autonomous research report
          </h1>
          <p className="text-sm text-gray-600 mb-6">
            Enter any academic, technical, or market topic. Our 3 agents will plan queries, search the live web, and write a cited report (100 tokens per run).
          </p>

          <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Impact of Retrieval-Augmented Generation (RAG) on Healthcare AI"
              disabled={loading}
              className="flex-1 px-4 py-3 text-sm border border-gray-300 rounded-md focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
            />
            <button
              type="submit"
              disabled={loading || !topic.trim()}
              className="inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white px-6 py-3 rounded-md text-sm font-semibold transition cursor-pointer shrink-0 whitespace-nowrap"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Researching...' : 'Generate Report'}
            </button>
          </form>

          {error && (
            <div className="mt-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-md">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="break-words">{error}</span>
            </div>
          )}
        </div>

        {/* Live 3-Agent Pipeline Tracker */}
        {(loading || report) && (
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {/* Planner */}
            <div className={`bg-white border rounded-lg p-5 min-w-0 ${plannerStatus === 'running' ? 'border-teal-500 ring-1 ring-teal-500/30' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="flex items-center gap-2 text-sm font-bold text-gray-900">
                  <Search className="w-4 h-4 text-teal-600" /> 1. Planner Agent
                </span>
                {renderStatusIcon(plannerStatus)}
              </div>
              <p className="text-xs text-gray-500">
                {plannerStatus === 'idle' && 'Waiting to start...'}
                {plannerStatus === 'running' && 'Generating focused search queries...'}
                {plannerStatus === 'done' && `Created ${queries.length} targeted queries`}
              </p>
              {queries.length > 0 && (
                <ul className="mt-3 space-y-1">
                  {queries.map((q, i) => (
                    <li key={i} className="text-xs text-gray-600 bg-gray-50 px-2.5 py-1 rounded border border-gray-100 truncate">
                      - {q}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Researcher */}
            <div className={`bg-white border rounded-lg p-5 min-w-0 ${researcherStatus === 'running' ? 'border-teal-500 ring-1 ring-teal-500/30' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="flex items-center gap-2 text-sm font-bold text-gray-900">
                  <Globe className="w-4 h-4 text-teal-600" /> 2. Researcher Agent
                </span>
                {renderStatusIcon(researcherStatus)}
              </div>
              <p className="text-xs text-gray-500">
                {researcherStatus === 'idle' && 'Waiting for Planner...'}
                {researcherStatus === 'running' && 'Searching live web sources...'}
                {researcherStatus === 'done' && `Collected ${sourcesCount} verified web sources`}
              </p>
            </div>

            {/* Writer */}
            <div className={`bg-white border rounded-lg p-5 min-w-0 ${writerStatus === 'running' ? 'border-teal-500 ring-1 ring-teal-500/30' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="flex items-center gap-2 text-sm font-bold text-gray-900">
                  <FileText className="w-4 h-4 text-teal-600" /> 3. Writer Agent
                </span>
                {renderStatusIcon(writerStatus)}
              </div>
              <p className="text-xs text-gray-500">
                {writerStatus === 'idle' && 'Waiting for Researcher...'}
                {writerStatus === 'running' && 'Compiling cited Markdown report...'}
                {writerStatus === 'done' && 'Report compiled & saved to history!'}
              </p>
            </div>
          </div>
        )}

        {/* Final Generated Report */}
        {report && (
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Generated Research Report
                </span>
                {typeof report.tokens_spent === 'number' && (
                  <span className="text-xs bg-teal-50 text-teal-800 border border-teal-200 px-2.5 py-0.5 rounded-full font-medium">
                    -{report.tokens_spent} tokens
                  </span>
                )}
              </div>
              <button
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white border border-gray-300 hover:border-teal-600 hover:text-teal-600 text-gray-700 px-3 py-1.5 rounded-md transition cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" /> Download .md
              </button>
            </div>

            <div className="p-5 sm:p-8 text-gray-800 leading-relaxed overflow-x-auto">
              <ReactMarkdown
                components={{
                  h1: ({ ...props }) => <h1 className="text-xl sm:text-2xl font-bold text-gray-950 mb-4 pb-2 border-b border-gray-200 break-words" {...props} />,
                  h2: ({ ...props }) => <h2 className="text-lg font-bold text-gray-900 mt-6 mb-3 break-words" {...props} />,
                  h3: ({ ...props }) => <h3 className="text-base font-semibold text-gray-900 mt-4 mb-2 break-words" {...props} />,
                  p: ({ ...props }) => <p className="text-sm text-gray-700 mb-3 leading-relaxed break-words" {...props} />,
                  ul: ({ ...props }) => <ul className="list-disc pl-5 space-y-1.5 mb-4 text-sm text-gray-700" {...props} />,
                  a: ({ ...props }) => <a className="text-teal-600 hover:underline font-medium break-all" target="_blank" rel="noreferrer" {...props} />,
                }}
              >
                {report.content}
              </ReactMarkdown>
            </div>

            {report.sources && report.sources.length > 0 && (
              <div className="px-5 sm:px-8 py-5 bg-gray-50 border-t border-gray-200">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-3">
                  Verified Web Sources ({report.sources.length})
                </h3>
                <div className="grid sm:grid-cols-2 gap-2">
                  {report.sources.map((src, idx) => (
                    <a
                      key={idx}
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 bg-white border border-gray-200 hover:border-teal-500 px-3 py-2 rounded text-xs text-gray-700 transition min-w-0"
                    >
                      <span className="truncate font-medium">{src.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Insufficient Tokens Modal (Payment Gateway hook ready) */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-gray-200 rounded-lg max-w-md w-full p-6 shadow-xl">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2 text-amber-700 font-bold">
                <Coins className="w-5 h-5" />
                <span>Tokens Exhausted</span>
              </div>
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="text-gray-400 hover:text-gray-700 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              You have <strong className="text-gray-900">{tokenInfo.balance}</strong> tokens left, and each research run requires{' '}
              <strong className="text-gray-900">{tokenInfo.required}</strong> tokens.
            </p>
            <div className="space-y-2.5 mb-5">
              <div className="flex items-center justify-between p-3 rounded border border-gray-200 bg-gray-50 text-sm">
                <div>
                  <p className="font-semibold text-gray-900">Starter Pack — 5,000 Tokens</p>
                  <p className="text-xs text-gray-500">One-time top-up</p>
                </div>
                <span className="font-bold text-teal-700">₹199</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded border border-teal-300 bg-teal-50/50 text-sm">
                <div>
                  <p className="font-semibold text-gray-900">Pro Monthly — 25,000 Tokens</p>
                  <p className="text-xs text-gray-500">30-day subscription</p>
                </div>
                <span className="font-bold text-teal-700">₹499/mo</span>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 cursor-pointer"
              >
                Later
              </button>
              <button
                onClick={() => navigate('/profile')}
                className="px-4 py-2 text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-md cursor-pointer"
              >
                Manage Plan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}