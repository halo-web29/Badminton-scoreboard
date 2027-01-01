import React, { useState, useEffect } from 'react';
import { Smartphone, Share, PlusSquare, Check, X, Download, MoreVertical } from 'lucide-react';
import { C_BASE_LIGHT, TeamColorConfig } from '../theme';

const DISMISS_KEY = 'scoreboard_install_dismissed_forever';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    Boolean((window.navigator as unknown as { standalone?: boolean }).standalone)
  );
}

function detectPlatform(): 'ios' | 'android' | 'desktop' {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

export function InstallPrompt({
  cBase,
  accentColor,
  isDark,
}: {
  cBase: typeof C_BASE_LIGHT;
  accentColor: TeamColorConfig;
  isDark: boolean;
}) {
  const [hidden, setHidden] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (isRunningStandalone()) return true;
    try {
      return localStorage.getItem(DISMISS_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [showGuide, setShowGuide] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installedNow, setInstalledNow] = useState(false);

  const platform = detectPlatform();

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalledNow(true);
      setHidden(true);
      setShowGuide(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (hidden || installedNow) return null;

  const dismissForever = () => {
    try {
      localStorage.setItem(DISMISS_KEY, 'true');
    } catch {}
    setShowGuide(false);
    setHidden(true);
  };

  const triggerNativeInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setHidden(true);
      setShowGuide(false);
    }
    setDeferredPrompt(null);
  };

  return (
    <>
      {/* Ultra-slim matching pill bar at the bottom of Setup */}
      <div
        id="pwa-install-banner"
        style={{
          marginTop: '12px',
          background: cBase.card,
          borderRadius: '16px',
          padding: '10px 12px 10px 14px',
          border: `1.5px solid ${cBase.softBorder}`,
          boxShadow: cBase.shadow,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <img
            src="./icons/icon-192.png"
            alt="Scoreboard icon"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: `1px solid ${cBase.softBorder}`,
              flexShrink: 0,
            }}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: cBase.text, lineHeight: 1.25 }}>
              Add Scoreboard to Home Screen
            </div>
            <div style={{ fontSize: '11.5px', color: cBase.sub, lineHeight: 1.3 }}>
              Full-screen app · works offline in halls
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
          <button
            id="open-install-guide-btn"
            onClick={() => (deferredPrompt ? triggerNativeInstall() : setShowGuide(true))}
            style={{
              background: accentColor.pillBg,
              color: accentColor.text,
              border: 'none',
              borderRadius: '10px',
              padding: '6px 11px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
              whiteSpace: 'nowrap',
            }}
          >
            {deferredPrompt ? 'Install' : 'How to'}
          </button>
          <button
            id="dismiss-install-banner-btn"
            onClick={dismissForever}
            title="Don't show again"
            aria-label="Dismiss install banner forever"
            style={{
              background: 'none',
              border: 'none',
              color: cBase.sub,
              padding: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
            }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Proper Step-by-Step Install Guide Modal */}
      {showGuide && (
        <div
          onClick={() => setShowGuide(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.45)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 120,
            padding: '20px',
          }}
        >
          <div
            className="modal-pop"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '400px',
              background: cBase.card,
              borderRadius: '22px',
              padding: '24px 20px 20px',
              boxShadow: cBase.cardShadow,
              border: isDark ? `1px solid ${cBase.border}` : 'none',
              position: 'relative',
            }}
          >
            <button
              onClick={() => setShowGuide(false)}
              aria-label="Close guide"
              style={{
                position: 'absolute',
                top: '14px',
                right: '14px',
                background: 'none',
                border: 'none',
                color: cBase.sub,
                cursor: 'pointer',
                padding: '6px',
                display: 'flex',
              }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <img
                src="./icons/icon-192.png"
                alt="Scoreboard"
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  border: `1.5px solid ${cBase.softBorder}`,
                }}
              />
              <div>
                <div style={{ fontSize: '18px', fontWeight: 800, color: cBase.text }}>Install Scoreboard</div>
                <div style={{ fontSize: '12.5px', color: cBase.sub }}>
                  Opens full-screen without browser bars & works offline
                </div>
              </div>
            </div>

            {platform === 'ios' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                <StepRow
                  num={1}
                  icon={<Share size={16} color={accentColor.primary} />}
                  text={
                    <>
                      In Safari, tap the <strong>Share</strong> button at the bottom of your screen
                    </>
                  }
                  cBase={cBase}
                  accent={accentColor}
                />
                <StepRow
                  num={2}
                  icon={<PlusSquare size={16} color={accentColor.primary} />}
                  text={
                    <>
                      Scroll down and tap <strong>Add to Home Screen</strong>
                    </>
                  }
                  cBase={cBase}
                  accent={accentColor}
                />
                <StepRow
                  num={3}
                  icon={<Check size={16} color={accentColor.primary} />}
                  text={
                    <>
                      Tap <strong>Add</strong> — launch <strong>Scoreboard</strong> straight from your home screen
                    </>
                  }
                  cBase={cBase}
                  accent={accentColor}
                />
              </div>
            ) : platform === 'android' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                <StepRow
                  num={1}
                  icon={<MoreVertical size={16} color={accentColor.primary} />}
                  text={
                    <>
                      Tap the <strong>menu (⋮)</strong> icon in the top-right of Chrome
                    </>
                  }
                  cBase={cBase}
                  accent={accentColor}
                />
                <StepRow
                  num={2}
                  icon={<Download size={16} color={accentColor.primary} />}
                  text={
                    <>
                      Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>
                    </>
                  }
                  cBase={cBase}
                  accent={accentColor}
                />
                <StepRow
                  num={3}
                  icon={<Check size={16} color={accentColor.primary} />}
                  text={
                    <>
                      Confirm <strong>Install</strong> — it appears with its own icon and works offline
                    </>
                  }
                  cBase={cBase}
                  accent={accentColor}
                />
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                <StepRow
                  num={1}
                  icon={<Smartphone size={16} color={accentColor.primary} />}
                  text={
                    <>
                      On <strong>iPhone (Safari)</strong>: tap <strong>Share → Add to Home Screen</strong>
                    </>
                  }
                  cBase={cBase}
                  accent={accentColor}
                />
                <StepRow
                  num={2}
                  icon={<Download size={16} color={accentColor.primary} />}
                  text={
                    <>
                      On <strong>Android / Desktop Chrome</strong>: click the <strong>Install</strong> icon in the address bar or menu
                    </>
                  }
                  cBase={cBase}
                  accent={accentColor}
                />
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                onClick={() => setShowGuide(false)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '14px',
                  border: 'none',
                  background: accentColor.primary,
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Got it
              </button>
              <button
                id="never-show-install-btn"
                onClick={dismissForever}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'transparent',
                  color: cBase.sub,
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Don&apos;t show this again
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function StepRow({
  num,
  icon,
  text,
  cBase,
  accent,
}: {
  num: number;
  icon: React.ReactNode;
  text: React.ReactNode;
  cBase: typeof C_BASE_LIGHT;
  accent: TeamColorConfig;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '11px 12px',
        borderRadius: '14px',
        background: cBase.inputBg,
        border: `1px solid ${cBase.softBorder}`,
      }}
    >
      <div
        style={{
          width: '26px',
          height: '26px',
          borderRadius: '8px',
          background: accent.pillBg,
          color: accent.text,
          fontSize: '12px',
          fontWeight: 800,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {num}
      </div>
      <div style={{ flex: 1, fontSize: '13px', lineHeight: 1.4, color: cBase.text }}>{text}</div>
      <div style={{ flexShrink: 0, opacity: 0.9 }}>{icon}</div>
    </div>
  );
}
