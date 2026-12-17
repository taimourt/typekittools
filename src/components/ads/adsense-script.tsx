"use client";

import { useEffect } from "react";
import { CookiePreferences } from "@/components/layout/cookie-consent";

declare global {
  interface Window {
    adsbygoogle?: any[] & { requestNonPersonalizedAds?: number };
  }
}

/**
 * Syncs Google AdSense personalization preference with user cookie consent.
 * The AdSense loader script itself is rendered in `<head>` in `RootLayout`.
 */
export function AdSenseScript() {
  useEffect(() => {
    const syncConsent = (advertisingAllowed: boolean) => {
      try {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.requestNonPersonalizedAds = advertisingAllowed ? 0 : 1;
      } catch {
        // Fallback
      }
    };

    try {
      const stored = localStorage.getItem("typekit_cookie_consent");
      if (stored) {
        const pref = JSON.parse(stored) as CookiePreferences;
        syncConsent(Boolean(pref.advertising));
      } else {
        syncConsent(false);
      }
    } catch {
      syncConsent(false);
    }

    const handleConsent = (e: CustomEvent<CookiePreferences>) => {
      syncConsent(Boolean(e.detail?.advertising));
    };

    window.addEventListener("typekit-consent-update" as any, handleConsent);
    return () => {
      window.removeEventListener("typekit-consent-update" as any, handleConsent);
    };
  }, []);

  return null;
}

