import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Share, Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const IOS_INSTALL_PROMPT_DISMISSED_KEY = 'ios-pwa-prompt-dismissed';
const PWA_INSTALLED_KEY = 'pwa-installed';
const DISMISSAL_DURATION_DAYS = 7;

function isIOSSafari(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|OPiOS|EdgiOS|Chrome|Chromium/.test(ua);
  
  return isIOS && isSafari;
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
  const dismissedAt = localStorage.getItem(IOS_INSTALL_PROMPT_DISMISSED_KEY);
  if (!dismissedAt) return false;
  
  const daysSince = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60 * 24);
  return daysSince < DISMISSAL_DURATION_DAYS;
}

export function IOSInstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    if (isPWAInstalled()) {
      return;
    }
    
    if (isDismissedRecently()) {
      return;
    }

    const shouldShow = isIOSSafari() && !isStandalone();
    
    if (shouldShow) {
      const timer = setTimeout(() => {
        setShowPrompt(true);
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        localStorage.setItem(PWA_INSTALLED_KEY, 'true');
        setShowPrompt(false);
        setShowInstructions(false);
      }
    };

    const standaloneQuery = window.matchMedia('(display-mode: standalone)');
    const fullscreenQuery = window.matchMedia('(display-mode: fullscreen)');
    const minimalUiQuery = window.matchMedia('(display-mode: minimal-ui)');

    standaloneQuery.addEventListener('change', handleDisplayModeChange);
    fullscreenQuery.addEventListener('change', handleDisplayModeChange);
    minimalUiQuery.addEventListener('change', handleDisplayModeChange);

    if (standaloneQuery.matches || fullscreenQuery.matches || minimalUiQuery.matches) {
      localStorage.setItem(PWA_INSTALLED_KEY, 'true');
    }

    return () => {
      standaloneQuery.removeEventListener('change', handleDisplayModeChange);
      fullscreenQuery.removeEventListener('change', handleDisplayModeChange);
      minimalUiQuery.removeEventListener('change', handleDisplayModeChange);
    };
  }, []);

  const handleDismiss = useCallback(() => {
    setShowPrompt(false);
    setShowInstructions(false);
    localStorage.setItem(IOS_INSTALL_PROMPT_DISMISSED_KEY, Date.now().toString());
  }, []);

  const handleShowInstructions = useCallback(() => {
    setShowInstructions(true);
  }, []);

  const handleGotIt = useCallback(() => {
    setShowPrompt(false);
    setShowInstructions(false);
    localStorage.setItem(PWA_INSTALLED_KEY, 'true');
    localStorage.setItem(IOS_INSTALL_PROMPT_DISMISSED_KEY, Date.now().toString());
  }, []);

  if (!showPrompt) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        className="fixed bottom-20 left-4 right-4 z-50 lg:left-auto lg:right-4 lg:bottom-4 lg:max-w-sm"
      >
        <Card className="shadow-lg border-primary/20 bg-card">
          <CardContent className="p-4">
            {!showInstructions ? (
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Plus className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm" data-testid="text-ios-install-title">
                    Add EKSU Marketplace to Home Screen
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Install our app for faster access and a better experience
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Button 
                      size="sm" 
                      onClick={handleShowInstructions} 
                      data-testid="button-ios-show-instructions"
                    >
                      Show me how
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={handleDismiss} 
                      data-testid="button-ios-dismiss"
                    >
                      Not now
                    </Button>
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6 shrink-0"
                  onClick={handleDismiss}
                  data-testid="button-ios-close"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm" data-testid="text-ios-instructions-title">
                    How to install
                  </p>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 shrink-0"
                    onClick={handleDismiss}
                    data-testid="button-ios-close-instructions"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-medium text-primary">
                      1
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        Tap the <Share className="inline w-4 h-4 mx-1 text-primary" /> Share button in Safari
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-medium text-primary">
                      2
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        Scroll down and tap <span className="font-medium">"Add to Home Screen"</span>
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-medium text-primary">
                      3
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        Tap <span className="font-medium">"Add"</span> to install
                      </p>
                    </div>
                  </div>
                </div>
                
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={handleGotIt}
                  className="w-full"
                  data-testid="button-ios-got-it"
                >
                  Got it, thanks!
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
