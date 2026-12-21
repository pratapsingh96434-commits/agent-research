import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Mail,
  Calendar,
  FileText,
  Globe,
  Edit3,
  Check,
  X,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://agent-research-api-00ho.onrender.com'
).replace(/\/+$/, '');

export default function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/auth');
      return;
    }

    const loadData = async () => {
      try {
        const [meRes, histRes] = await Promise.all([
          fetch(`${API_BASE}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE}/api/research/history`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (meRes.status === 401) {
          localStorage.removeItem('token');
          navigate('/auth');
          return;
        }

        const meData = await meRes.json();
        const histData = await histRes.json();

        setProfile(meData);
        setNewName(meData.name);
        setReports(Array.isArray(histData) ? histData : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  const handleSaveName = async () => {
    if (!newName.trim()) return;
    setSaving(true);
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newName }),
      });
      if (res.ok) {
        const updated = await res.json();
        setProfile(updated);
        localStorage.setItem('user', JSON.stringify(updated));
        setEditing(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const totalSources = reports.reduce(
    (sum, r) => sum + (Array.isArray(r.sources) ? r.sources.length : 0),
    0
  );

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F1F4F4] flex items-center justify-center text-sm text-gray-500">
        Loading researcher profile...
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F1F4F4] py-6 sm:py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Researcher Profile Header Card */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
              {/* Large Teal Monogram Avatar */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-teal-600 text-white text-xl sm:text-2xl font-bold flex items-center justify-center shrink-0">
                {getInitials(profile?.name)}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified Researcher
                  </span>
                </div>

                {editing ? (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="px-3 py-1.5 text-base font-bold border border-gray-300 rounded-md focus:outline-none focus:border-teal-600 w-full max-w-[200px]"
                    />
                    <button
                      onClick={handleSaveName}
                      disabled={saving}
                      className="p-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 cursor-pointer shrink-0"
                      title="Save"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setEditing(false);
                        setNewName(profile?.name || '');
                      }}
                      className="p-2 bg-gray-100 text-gray-600 rounded-md hover:bg-gray-200 cursor-pointer shrink-0"
                      title="Cancel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-950 truncate">{profile?.name}</h1>
                    <button
                      onClick={() => setEditing(true)}
                      className="text-gray-400 hover:text-teal-600 p-1 cursor-pointer shrink-0"
                      title="Edit name"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-600 mt-2">
                  <span className="flex items-center gap-1.5 break-all">
                    <Mail className="w-4 h-4 text-gray-400 shrink-0" /> {profile?.email}
                  </span>
                  {profile?.created_at && (
                    <span className="flex items-center gap-1.5 shrink-0">
                      <Calendar className="w-4 h-4 text-gray-400 shrink-0" /> Joined{' '}
                      {new Date(profile.created_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <Link
              to="/workspace"
              className="inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-md text-sm font-semibold transition shrink-0"
            >
              New Research <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Research Metrics Row */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">
              <span>Reports Generated</span>
              <FileText className="w-4 h-4 text-teal-600" />
            </div>
            <p className="text-3xl font-bold text-gray-950">{reports.length}</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">
              <span>Web Sources Cited</span>
              <Globe className="w-4 h-4 text-teal-600" />
            </div>
            <p className="text-3xl font-bold text-gray-950">{totalSources}</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">
              <span>Active Pipeline</span>
              <ShieldCheck className="w-4 h-4 text-teal-600" />
            </div>
            <p className="text-lg font-bold text-teal-700 mt-1">3-Agent Autonomous</p>
          </div>
        </div>

        {/* Recent Research Activity */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-gray-950">Recent Research Publications</h2>
            <Link to="/dashboard" className="text-xs font-semibold text-teal-600 hover:underline">
              View all in archive →
            </Link>
          </div>

          {reports.length === 0 ? (
            <p className="text-sm text-gray-500 py-4">
              No research reports generated yet. Start your first report in the Workspace!
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {reports.slice(0, 5).map((rep) => (
                <div key={rep.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{rep.topic}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {Array.isArray(rep.sources) ? rep.sources.length : 0} sources •{' '}
                      {new Date(rep.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Link
                    to="/dashboard"
                    className="text-xs font-semibold text-teal-600 hover:text-teal-700 shrink-0"
                  >
                    Read report
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}