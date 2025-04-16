export function getVideoIdFromUrl(url) {
    try {
      const parsedUrl = new URL(url);
  
      // Format: https://www.youtube.com/watch?v=VIDEO_ID
      if (parsedUrl.hostname.includes('youtube.com') && parsedUrl.searchParams.has('v')) {
        return parsedUrl.searchParams.get('v');
      }
  
      // Format: https://youtu.be/VIDEO_ID
      if (parsedUrl.hostname === 'youtu.be') {
        return parsedUrl.pathname.slice(1); // Remove leading slash
      }
  
      // Format: https://www.youtube.com/embed/VIDEO_ID
      if (parsedUrl.pathname.startsWith('/embed/')) {
        return parsedUrl.pathname.split('/embed/')[1];
      }
  
      return null;
    } catch (err) {
      return null;
    }
}