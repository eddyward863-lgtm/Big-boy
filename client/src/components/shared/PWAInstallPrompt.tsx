import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Download, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PWA_INSTALLED_KEY = 'pwa-installed';
const PWA_PROMPT_DISMISSED_KEY = 'pwa-prompt-dismissed';
const DISMISSAL_DURATION_DAYS = 7;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandalone(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  
  const navigatorStandalone = (window.navigator as { standalone?: boolean }).standalone === true;
  
  const standaloneMediaQuery = window.matchMedia('(display-mode: standalone)').matches;
  const fullscreenMediaQuery = window.matchMedia('(display-mode: fullscreen)').matches;
  const minimalUiMediaQuery = window.matchMedia('(display-mode: minimal-ui)').matches;
  const windowControlsOverlay = window.matchMedia('(display-mode: window-controls-overlay)').matches;
  
  const androidAppReferrer = document.referrer.includes('android-app://');
  
  return (
    navigatorStandalone ||
    standaloneMediaQuery ||
    fullscreenMediaQuery ||
    minimalUiMediaQuery ||
    windowControlsOverlay ||
    androidAppReferrer
  );
}

function isPWAInstalled(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  
  const installedFlag = localStorage.getItem(PWA_INSTALLED_KEY) === 'true';
  
  return installedFlag || isStandalone();
}

function isDismissedRecently(): boolean {
  const dismissedAt = localStorage.getItem(PWA_PROMPT_DISMISSED_KEY);
  if (!dismissedAt) return false;
  
  const daysSince = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60 * 24);
  return daysSince < DISMISSAL_DURATION_DAYS;
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(() => isPWAInstalled());
  const promptHandledRef = useRef(false);

  useEffect(() => {
    if (isPWAInstalled()) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      
      if (promptHandledRef.current || isPWAInstalled()) {
        return;
      }
      
      promptHandledRef.current = true;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      
      setTimeout(() => {
        if (!isPWAInstalled() && !isDismissedRecently()) {
          setShowPrompt(true);
        }
      }, 3000);
    };

    const handleAppInstalled = () => {
      localStorage.setItem(PWA_INSTALLED_KEY, 'true');
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        localStorage.setItem(PWA_INSTALLED_KEY, 'true');
        setIsInstalled(true);
        setShowPrompt(false);
        setDeferredPrompt(null);
      }
    };

    const standaloneQuery = window.matchMedia('(display-mode: standalone)');
    const fullscreenQuery = window.matchMedia('(display-mode: fullscreen)');
    const minimalUiQuery = window.matchMedia('(display-mode: minimal-ui)');
    const windowControlsQuery = window.matchMedia('(display-mode: window-controls-overlay)');

    standaloneQuery.addEventListener('change', handleDisplayModeChange);
    fullscreenQuery.addEventListener('change', handleDisplayModeChange);
    minimalUiQuery.addEventListener('change', handleDisplayModeChange);
    windowControlsQuery.addEventListener('change', handleDisplayModeChange);

    if (standaloneQuery.matches || fullscreenQuery.matches || minimalUiQuery.matches || windowControlsQuery.matches) {
      localStorage.setItem(PWA_INSTALLED_KEY, 'true');
      setIsInstalled(true);
    }

    return () => {
      standaloneQuery.removeEventListener('change', handleDisplayModeChange);
      fullscreenQuery.removeEventListener('change', handleDisplayModeChange);
      minimalUiQuery.removeEventListener('change', handleDisplayModeChange);
      windowControlsQuery.removeEventListener('change', handleDisplayModeChange);
    };
  }, []);

  const handleInstall = useCallback(async () => {
    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        localStorage.setItem(PWA_INSTALLED_KEY, 'true');
        setIsInstalled(true);
        setShowPrompt(false);
      }
      setDeferredPrompt(null);
    } catch {
    }
  }, [deferredPrompt]);

  const handleDismiss = useCallback(() => {
    setShowPrompt(false);
    localStorage.setItem(PWA_PROMPT_DISMISSED_KEY, Date.now().toString());
  }, []);

  if (!showPrompt || isInstalled) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        className="fixed bottom-20 left-4 right-4 z-50 lg:left-auto lg:right-4 lg:bottom-4 lg:max-w-sm"
      >
        <Card className="shadow-lg border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Download className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">Install EKSU Marketplace</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Get faster access and offline support
                </p>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" onClick={handleInstall} data-testid="button-install-pwa">
                    Install
                  </Button>
                  <Button size="sm" variant="ghost" onClick={handleDismiss} data-testid="button-dismiss-pwa">
                    Not now
                  </Button>
                </div>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6 shrink-0"
                onClick={handleDismiss}
                data-testid="button-close-pwa"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
