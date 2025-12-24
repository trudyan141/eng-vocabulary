'use client';

import { useState, useEffect } from 'react';
import Button from './ui/Button';
import { Download, Smartphone } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallPWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    // Check if iOS
    const isIOSDevice = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(isIOSDevice);

    // Listen for install prompt (Android/Desktop)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Listen for app installed
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setIsInstallable(false);
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIOSInstructions(true);
      return;
    }

    if (!deferredPrompt) return;

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setIsInstallable(false);
    }
  };

  if (isInstalled) {
    return (
      <div className="flex items-center gap-2 text-green-400 text-sm">
        <Smartphone size={16} />
        <span>App installed!</span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Button
          onClick={handleInstallClick}
          icon={<Download size={18} />}
          disabled={!isInstallable && !isIOS}
        >
          Install App
        </Button>
        {!isInstallable && !isIOS && (
          <span className="text-xs text-gray-500">
            (Open in browser to install)
          </span>
        )}
      </div>

      {/* iOS Instructions Modal */}
      {showIOSInstructions && isIOS && (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 space-y-3">
          <p className="text-sm font-medium text-white">Install on iOS:</p>
          <ol className="text-sm text-gray-400 space-y-2 list-decimal list-inside">
            <li>Tap the <strong className="text-white">Share</strong> button (box with arrow)</li>
            <li>Scroll down and tap <strong className="text-white">&quot;Add to Home Screen&quot;</strong></li>
            <li>Tap <strong className="text-white">&quot;Add&quot;</strong> to confirm</li>
          </ol>
          <button
            onClick={() => setShowIOSInstructions(false)}
            className="text-xs text-violet-400 hover:underline"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
