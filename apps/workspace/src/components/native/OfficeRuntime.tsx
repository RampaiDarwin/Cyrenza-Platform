'use client';

import Script from 'next/script';
import { useRef, useState } from 'react';

/** Do not mount a host client until the real SDK has loaded. */
export function OfficeRuntime({ nonce, children }: { nonce?: string; children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  // Office.js disables browser history APIs in some hosts. Next still needs its
  // own original methods; preserve them before loading the host SDK.
  const history = useRef(typeof window === 'undefined' ? null : { push: window.history.pushState, replace: window.history.replaceState });
  return <><Script id="cyrenza-office-sdk" src="https://appsforoffice.microsoft.com/lib/1/hosted/office.js" strategy="afterInteractive" nonce={nonce} onReady={() => {
    if (history.current) { window.history.pushState = history.current.push; window.history.replaceState = history.current.replace; }
    setReady(true);
  }} onError={() => setFailed(true)} />{ready ? children : <main className="p-4 text-sm" role={failed ? 'alert' : 'status'}>{failed ? 'Microsoft Office could not be loaded. Check your connection and reopen the pane.' : 'Opening Cyrenza for Office…'}</main>}</>;
}
