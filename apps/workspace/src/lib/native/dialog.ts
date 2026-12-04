/** Office authentication uses Cyrenza's existing server session, not a Graph token. */
export function openNativeDialog(path: '/native/auth' | '/native/connect', onComplete: () => void): Promise<void> {
  const state = crypto.randomUUID();
  const url = new URL(path, window.location.origin);
  url.searchParams.set('state', state);
  return new Promise((resolve, reject) => {
    Office.context.ui.displayDialogAsync(url.toString(), { height: 65, width: 40, displayInIframe: false }, result => {
      if (result.status !== Office.AsyncResultStatus.Succeeded) { reject(new Error(result.error.message)); return; }
      const dialog = result.value;
      dialog.addEventHandler(Office.EventType.DialogMessageReceived, event => {
        if (!('message' in event) || !('origin' in event) || event.origin !== window.location.origin) return;
        try {
          const message = JSON.parse(event.message) as { state?: string; type?: string };
          if (message.state !== state || message.type !== 'cyrenza-session-ready') return;
          dialog.close();
          onComplete(); // Recheck the BFF session; a window message grants nothing.
        } catch { /* Never treat malformed cross-window content as authentication. */ }
      });
      dialog.addEventHandler(Office.EventType.DialogEventReceived, () => onComplete());
      resolve();
    });
  });
}
