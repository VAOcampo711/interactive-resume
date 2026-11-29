import { describe, it, expect, vi } from 'vitest';
import { track } from '@vercel/analytics';
import { trackCvDownload } from '../lib/analytics';

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }));

describe('trackCvDownload', () => {
    it('sends a CV download event with the format and where the link was', () => {
        trackCvDownload('docx', 'contact');

        expect(track).toHaveBeenCalledWith('CV download', { format: 'docx', location: 'contact' });
    });
});
