import { useState } from 'react';
import { startOAuthFlow, clearToken } from '../utils/oauth';
import { LogIn, LogOut, Settings, ExternalLink, AlertCircle } from 'lucide-react';

interface Props {
  clientId: string;
  token: string | null;
  onClientIdChange: (id: string) => void;
  onSignOut: () => void;
}

export default function GooglePhotosAuth({ clientId, token, onClientIdChange, onSignOut }: Props) {
  const [showSetup, setShowSetup] = useState(!clientId);
  const [draft, setDraft] = useState(clientId);
  const [connecting, setConnecting] = useState(false);

  async function handleConnect() {
    if (!draft.trim()) return;
    onClientIdChange(draft.trim());
    setShowSetup(false);
    setConnecting(true);
    try {
      await startOAuthFlow(draft.trim());
      // Page redirects away; connecting stays true until redirect returns
    } catch (e) {
      setConnecting(false);
      console.error(e);
    }
  }

  function handleSignOut() {
    clearToken();
    onSignOut();
  }

  if (token) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl">
        <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
        <span className="text-sm text-emerald-300 font-medium flex-1">Connected to Google Photos</span>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    );
  }

  if (!showSetup) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-2xl">
        <div className="w-2 h-2 rounded-full bg-zinc-600 shrink-0" />
        <span className="text-sm text-zinc-400 flex-1">Not connected to Google Photos</span>
        <button
          onClick={() => setShowSetup(true)}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <Settings size={14} />
          Configure
        </button>
        <button
          onClick={() => clientId && startOAuthFlow(clientId)}
          disabled={!clientId || connecting}
          className="flex items-center gap-1.5 text-xs bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-3 py-1.5 rounded-lg transition-colors"
        >
          <LogIn size={14} />
          {connecting ? 'Redirecting…' : 'Connect'}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-5 bg-zinc-900 border border-zinc-700 rounded-2xl">
      <div className="flex items-start gap-3">
        <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
        <div className="text-sm text-zinc-400 space-y-1">
          <p className="font-medium text-zinc-300">One-time Google Cloud setup required</p>
          <p>You need a free Google OAuth Client ID to connect. This keeps your photos private to you.</p>
          <a
            href="https://console.cloud.google.com/apis/credentials"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors"
          >
            Open Google Cloud Console <ExternalLink size={12} />
          </a>
        </div>
      </div>

      <details className="text-xs text-zinc-500 bg-zinc-800/60 rounded-lg p-3 cursor-pointer">
        <summary className="font-medium text-zinc-400 cursor-pointer">Setup instructions</summary>
        <ol className="mt-2 space-y-1 list-decimal list-inside leading-relaxed">
          <li>Go to Google Cloud Console → APIs &amp; Services → Credentials</li>
          <li>Create a new project (or select an existing one)</li>
          <li>Click <strong>"Enable APIs"</strong> and enable <strong>Photos Library API</strong></li>
          <li>Go to <strong>OAuth consent screen</strong> → set to External, fill in app name</li>
          <li>Under <strong>Scopes</strong>, add <code>photoslibrary.readonly</code></li>
          <li>Under <strong>Test users</strong>, add your Google account email</li>
          <li>Go to <strong>Credentials → Create Credentials → OAuth Client ID</strong></li>
          <li>Application type: <strong>Web application</strong></li>
          <li>Add <code>{window.location.origin}</code> to Authorized redirect URIs</li>
          <li>Copy the Client ID and paste it below</li>
        </ol>
      </details>

      <div className="flex flex-col gap-2">
        <label className="text-xs text-zinc-400">Google OAuth Client ID</label>
        <input
          type="text"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          placeholder="1234567890-abc...apps.googleusercontent.com"
          className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 font-mono"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setShowSetup(false)}
          className="flex-1 py-2 text-sm text-zinc-400 hover:text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleConnect}
          disabled={!draft.trim() || connecting}
          className="flex-1 flex items-center justify-center gap-2 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
        >
          <LogIn size={16} />
          {connecting ? 'Connecting…' : 'Save & Connect'}
        </button>
      </div>
    </div>
  );
}
