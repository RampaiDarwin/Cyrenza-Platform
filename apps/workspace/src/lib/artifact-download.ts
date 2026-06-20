import { getApiBaseUrl, artifactsApi } from '@/lib/api';
import { notify } from '@/lib/notify';

/** Prepend the API base for relative artifact URLs (the backend sends /v1/… paths
 *  that would otherwise resolve against the frontend origin). */
function resolveUrl(url: string | undefined, fallbackPath: string): string {
  if (!url) return `${getApiBaseUrl()}${fallbackPath}`;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${getApiBaseUrl()}${url.startsWith('/v1/') ? url.slice(3) : url}`;
}

/** Path-safe download filename when the backend didn't supply meta.filename. */
function safeFilename(title: string, format: string): string {
  const slug = title.replace(/[/\\:?*"<>|]/g, '-').replace(/\s+/g, '_').slice(0, 200);
  return `${slug}.${format}`;
}

/**
 * Download an artifact, refreshing an expired signed URL once on 403 before
 * giving up. Shared by the chat artifact card and the workspace artifacts
 * library so both recover from short-lived signed URLs (an archived conversation
 * can come back weeks later). A 404 collapses to the same access-denied toast —
 * we don't leak file existence (Tranche 2 backend policy).
 */
export async function downloadArtifact(opts: {
  artifactId: string;
  downloadUrl?: string;
  title: string;
  format: string;
}): Promise<void> {
  const { artifactId, downloadUrl, title, format } = opts;
  const resolvedDownloadUrl = resolveUrl(downloadUrl, `/artifacts/${artifactId}/download`);

  try {
    let res = await fetch(resolvedDownloadUrl, { credentials: 'include' });
    if (res.status === 403) {
      try {
        const fresh = await artifactsApi.signedUrl(artifactId);
        const refreshed = resolveUrl(fresh.download_url, `/artifacts/${artifactId}/download`);
        res = await fetch(refreshed, { credentials: 'include' });
        if (res.status === 403 || res.status === 404) {
          notify.error('You do not have access to this file.');
          return;
        }
      } catch {
        notify.error('You do not have access to this file.');
        return;
      }
    } else if (res.status === 404) {
      notify.error('You do not have access to this file.');
      return;
    }
    if (!res.ok) throw new Error('Download failed');

    const meta = await res.json();
    const contentUrl = meta.download_url
      ? resolveUrl(meta.download_url, `/artifacts/${artifactId}/content`)
      : resolvedDownloadUrl;
    const link = document.createElement('a');
    link.href = contentUrl;
    link.download = meta.filename || safeFilename(title, format);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch {
    const contentUrl = resolveUrl(downloadUrl, `/artifacts/${artifactId}/content?format=${format}`);
    window.open(contentUrl, '_blank');
  }
}
