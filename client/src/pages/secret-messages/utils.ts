export function getFullUrl(slug: string): string {
  if (!slug) {
    console.warn('getFullUrl called with undefined or empty slug');
    return '';
  }
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  return `${baseUrl}/secret/${slug}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
