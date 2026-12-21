import { useEffect, useId, useRef } from 'react';
import { getTurnstileSiteKey } from '../services/webSupabase';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement | string,
        options: {
          sitekey: string;
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
          theme?: 'light' | 'dark' | 'auto';
        },
      ) => string;
      remove?: (widgetId: string) => void;
      reset?: (widgetId: string) => void;
    };
  }
}

const TURNSTILE_SCRIPT_ID = 'cf-turnstile-script';

interface TurnstileBoxProps {
  onTokenChange: (token: string) => void;
  theme?: 'light' | 'dark';
  resetSignal?: number;
}

export function TurnstileBox({
  onTokenChange,
  theme = 'light',
  resetSignal = 0,
}: TurnstileBoxProps) {
  const siteKey = getTurnstileSiteKey();
  const containerId = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  const onTokenRef = useRef(onTokenChange);

  useEffect(() => {
    onTokenRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    if (resetSignal === 0) return;
    if (widgetIdRef.current && window.turnstile?.reset) {
      window.turnstile.reset(widgetIdRef.current);
    }
    onTokenRef.current('');
  }, [resetSignal]);

  useEffect(() => {
    if (!siteKey) return;

    let cancelled = false;
    let widgetId: string | undefined;

    function mountWidget() {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      if (widgetId) return;
      widgetId = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme,
        callback: (token) => onTokenRef.current(token),
        'expired-callback': () => onTokenRef.current(''),
        'error-callback': () => onTokenRef.current(''),
      });
      widgetIdRef.current = widgetId;
    }

    if (window.turnstile) {
      mountWidget();
    } else {
      let script = document.getElementById(
        TURNSTILE_SCRIPT_ID,
      ) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = TURNSTILE_SCRIPT_ID;
        script.src =
          'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', mountWidget);
      return () => {
        cancelled = true;
        script?.removeEventListener('load', mountWidget);
        if (widgetId && window.turnstile?.remove) {
          window.turnstile.remove(widgetId);
        }
        widgetIdRef.current = undefined;
      };
    }

    return () => {
      cancelled = true;
      if (widgetId && window.turnstile?.remove) {
        window.turnstile.remove(widgetId);
      }
      widgetIdRef.current = undefined;
    };
  }, [siteKey, theme]);

  if (!siteKey) return null;

  return (
    <div className="my-3">
      <div id={`turnstile-${containerId}`} ref={containerRef} />
    </div>
  );
}
