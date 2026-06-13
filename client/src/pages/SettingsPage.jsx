import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSettings, updateSettings } from '../services/settingsService';
import { useToast } from '../hooks/useToast';

const modelGroups = [
  {
    label: '✦ Gemini Models',
    models: [
      { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
      { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
      { value: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
      { value: 'gemini-2.0-flash-lite', label: 'Gemini 2.0 Flash Lite' },
    ],
  },
  {
    label: '◉ OpenAI Models',
    models: [
      { value: 'gpt-4.1-mini', label: 'GPT-4.1 Mini' },
      { value: 'gpt-4.1', label: 'GPT-4.1' },
      { value: 'gpt-4.1-nano', label: 'GPT-4.1 Nano' },
      { value: 'gpt-4o', label: 'GPT-4o' },
      { value: 'gpt-4o-mini', label: 'GPT-4o Mini' },
    ],
  },
];

const SettingsPage = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [settings, setSettings] = useState({ selectedModel: 'gemini-2.5-flash', temperature: 0.7, maxTokens: 8192 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getSettings();
        setSettings({ selectedModel: data.selectedModel, temperature: data.temperature, maxTokens: data.maxTokens });
      } catch { /* use defaults */ }
      setLoading(false);
    };
    fetch();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings(settings);
      success('Settings saved');
    } catch { error('Failed to save'); }
    setSaving(false);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-dark-50 dark:bg-dark-950"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-dark-50 dark:bg-dark-950 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <button onClick={() => navigate('/')} className="btn-ghost flex items-center gap-2 text-sm text-dark-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back to Chat
        </button>

        <div className="card p-8">
          <h1 className="text-xl font-bold text-dark-900 dark:text-dark-100 mb-6">AI Settings</h1>

          <div className="space-y-6">
            {/* Model Selection */}
            <div>
              <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-2">Model</label>
              <select
                value={settings.selectedModel}
                onChange={(e) => setSettings({ ...settings, selectedModel: e.target.value })}
                className="input-field"
              >
                {modelGroups.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.models.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                  </optgroup>
                ))}
              </select>
              <p className="text-xs text-dark-400 mt-1">Select the AI model for your conversations</p>
            </div>

            {/* Temperature */}
            <div>
              <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-2">
                Temperature: <span className="text-primary-500 font-bold">{settings.temperature}</span>
              </label>
              <input
                type="range" min="0" max="2" step="0.1"
                value={settings.temperature}
                onChange={(e) => setSettings({ ...settings, temperature: parseFloat(e.target.value) })}
                className="w-full h-2 bg-dark-200 dark:bg-dark-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
              />
              <div className="flex justify-between text-xs text-dark-400 mt-1">
                <span>Precise (0)</span><span>Creative (2)</span>
              </div>
            </div>

            {/* Max Tokens */}
            <div>
              <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-2">Max Tokens</label>
              <input
                type="number" min="100" max="128000" step="100"
                value={settings.maxTokens}
                onChange={(e) => setSettings({ ...settings, maxTokens: parseInt(e.target.value) || 4096 })}
                className="input-field"
              />
              <p className="text-xs text-dark-400 mt-1">Maximum number of tokens in the response (100 – 128,000)</p>
            </div>

            <button onClick={handleSave} disabled={saving} className="btn-primary w-full py-3">
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
