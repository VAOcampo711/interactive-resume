import { Download, Mail } from 'lucide-react';
import type { Introduction as Intro } from "../types/resume";
import { CV_FILES } from '../data/cvFiles';
import { trackCvDownload } from '../lib/analytics';

const buttonClassName =
    "inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 rounded-xl font-medium transition-colors";

export default function Introduction({ data }: Readonly<{ data: Intro }>) {
    return (
        <section id="introduction" className="w-full py-16 sm:py-20 bg-gray-50 dark:bg-gray-800">
            <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 text-center">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white">
                    {data.name}
                </h1>
                <p className="mt-2 text-lg sm:text-xl font-semibold text-blue-700 dark:text-blue-300">
                    {data.headline}
                </p>
                <p className="mt-4 max-w-3xl mx-auto text-base sm:text-lg text-gray-600 dark:text-gray-300">
                    {data.summary}
                </p>
                <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center print:hidden">
                    <a
                        href={CV_FILES.pdf}
                        download
                        onClick={() => trackCvDownload('pdf', 'introduction')}
                        className={`${buttonClassName} bg-blue-600 hover:bg-blue-700 text-white shadow`}
                    >
                        <Download size={18} aria-hidden="true" />
                        Download CV
                    </a>
                    <a
                        href="#contact"
                        className={`${buttonClassName} border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700`}
                    >
                        <Mail size={18} aria-hidden="true" />
                        Get in touch
                    </a>
                </div>
            </div>
        </section>
    );
}
