import { API_ORIGIN } from '../api/apiClient';

const RAILWAY_ORIGIN = API_ORIGIN;

/**
 * Resolves static media file paths (/uploads/photo.jpg) to the live Railway backend origin
 * or returns full URLs unchanged.
 */
export function resolveMediaUrl(path?: string | null): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    if (path.startsWith('http://') && !path.includes('localhost') && !path.includes('127.0.0.1')) {
      return path.replace('http://', 'https://');
    }
    return path;
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${RAILWAY_ORIGIN}${cleanPath}`;
}
