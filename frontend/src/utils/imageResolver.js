import { getApiUrl } from './apiUrl';

export const resolveImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const baseUrl = getApiUrl();
  return `${baseUrl}${path}`;
};
