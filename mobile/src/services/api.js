// IMPORTANT: "localhost" on your phone means the phone itself, not your
// computer. While developing with Expo Go, set this to your computer's
// LAN IP, e.g. "http://192.168.1.23:4000". Once deployed, point this at
// your hosted backend URL instead.
export const API_BASE_URL = 'http://192.168.1.23:4000';

/**
 * Sends one or more photo URIs (from expo-image-picker) to the backend
 * for analysis.
 *
 * @param {Array<{ uri: string, mimeType?: string }>} photos
 * @param {string} [note]
 * @returns {Promise<{ report: object, pdfBase64: string }>}
 */
export async function analyzeDocuments(photos, note) {
  const formData = new FormData();

  photos.forEach((photo, index) => {
    const uriParts = photo.uri.split('.');
    const fileType = uriParts[uriParts.length - 1];
    formData.append('images', {
      uri: photo.uri,
      name: `document-${index}.${fileType}`,
      type: photo.mimeType || `image/${fileType}`,
    });
  });

  if (note) {
    formData.append('note', note);
  }

  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'multipart/form-data' },
    body: formData,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `Request failed with status ${response.status}`);
  }

  return response.json();
}

export async function checkHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  return response.json();
}
