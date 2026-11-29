import { Download, FileText } from 'lucide-react';
import { CV_FILES } from '../data/cvFiles';
import { trackCvDownload } from '../lib/analytics';

const linkClassName = "flex items-center gap-3 px-6 py-4 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-2xl font-medium transition-colors duration-200 shadow border border-gray-200 dark:border-gray-700";

export default function DownloadButtons() {
    return (
        <div className="text-center mt-8 print:hidden">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                Download Resume
            </h3>
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-center mt-8">
                <a href={CV_FILES.pdf} download onClick={() => trackCvDownload('pdf', 'contact')} className={linkClassName}>
                    <FileText size={20} className="text-red-600 dark:text-red-400" />
                    Download PDF
                </a>

                <a href={CV_FILES.docx} download onClick={() => trackCvDownload('docx', 'contact')} className={linkClassName}>
                    <Download size={20} className="text-blue-600 dark:text-blue-400" />
                    Download Word
                </a>
            </div>
        </div>
    );
}
