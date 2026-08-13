import { artifactsApi } from '@/lib/api';
import { notify } from '@/lib/notify';

function safeFilename(title: string, format: string): string {
  const slug = title.replace(/[/\\:?*"<>|]/g, '-').replace(/\s+/g, '_').slice(0, 200);
  return `${slug}.${format}`;
}

/** Download an authenticated work product through the same-origin BFF. */
export async function downloadArtifact(opts: {
  artifactId: string;
  downloadUrl?: string;
  title: string;
  format: string;
}): Promise<void> {
  const { artifactId, title, format } = opts;
  try {
    const blob = await artifactsApi.download(artifactId);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeFilename(title, format);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch {
    notify.error('This work product could not be downloaded.');
  }
}
