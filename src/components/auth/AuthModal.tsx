import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useUserListStore } from '@/stores/userListStore';
import { useToast } from '@/components/ui/Toast';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { connect, connectError, isConnecting } = useAuthStore();
  const { syncUserList, isSyncing } = useUserListStore();
  const { showToast } = useToast();
  
  const [username, setUsername] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    try {
      // 1. Connect User
      const success = await connect(username.trim());
      
      if (success) {
        showToast({ message: `Successfully connected ${username}! Syncing list...`, type: 'success' });
        
        // 2. Automatically trigger full MAL List fetch and sync
        await syncUserList(username.trim());
        
        showToast({ message: 'List synchronized completely.', type: 'info' });
        onClose();
        setUsername('');
      } else {
        showToast({ message: 'Failed to find user. Check username.', type: 'error' });
      }
    } catch (err) {
      showToast({ message: 'A connection error occurred.', type: 'error' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-fade-in"
        onClick={(!isConnecting && !isSyncing) ? onClose : undefined}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md glass-heavy p-8 rounded-3xl border border-[var(--color-border-accent)] animate-scale-in shadow-2xl">
        
        <button 
          onClick={onClose}
          disabled={isConnecting || isSyncing}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-[var(--color-bg-surface)] hover:text-white transition-colors disabled:opacity-50"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto bg-[var(--color-bg-elevated)] rounded-2xl flex items-center justify-center shadow-inner mb-4 border border-[var(--color-border)]">
             <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5c-1.1 0-2 .9-2 2v2M21 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M7 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
            Connect to MAL
          </h2>
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Enter your public MyAnimeList username. We will securely synchronize your tracking data.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <input
              type="text"
              placeholder="e.g. BokuNoGrit"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isConnecting || isSyncing}
              className="w-full bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-xl px-4 py-3 outline-none focus:border-[var(--color-accent)] transition-colors text-white placeholder-[var(--color-text-muted)]"
              autoFocus
            />
            {connectError && (
              <p className="text-xs text-[var(--color-error)] mt-2 italic px-1 animate-fade-in">
                {connectError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!username.trim() || isConnecting || isSyncing}
            className="w-full py-3.5 rounded-xl font-bold transition-all text-sm uppercase tracking-wider relative overflow-hidden group disabled:opacity-50"
            style={{
              background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-dark))',
              color: 'var(--color-bg-primary)',
              boxShadow: 'var(--shadow-glow)',
            }}
          >
            {(isConnecting || isSyncing) ? (
              <div className="flex items-center justify-center gap-3">
                <div className="w-5 h-5 rounded-full border-2 border-black/30 border-t-black animate-spin" />
                {isConnecting ? 'Verifying...' : 'Syncing Library...'}
              </div>
            ) : (
              'Synchronize Account'
            )}
          </button>
        </form>

      </div>
    </div>
  );
}
