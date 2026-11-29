import { track } from '@vercel/analytics';

export type CvFormat = 'pdf' | 'docx';
export type CvLinkLocation = 'introduction' | 'contact';

// Vercel only records custom events on Pro and Enterprise plans. On Hobby this is a no-op,
// and page views (tracked by <Analytics /> in App.tsx) are still recorded.
export const trackCvDownload = (format: CvFormat, location: CvLinkLocation) =>
    track('CV download', { format, location });
