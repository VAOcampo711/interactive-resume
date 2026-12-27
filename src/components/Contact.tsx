import type { LucideIcon } from 'lucide-react';
import { BriefcaseBusiness, CodeXml, Mail, Smartphone } from 'lucide-react';
import type { ContactInfo } from "../types/resume";
import DownloadButtons from './DownloadButtons';
import CopyButton from './CopyButton';

type ContactMethod = {
    label: string;
    value: string;
    href: string;
    icon: LucideIcon;
    // What the copy button copies, as in "Copy email address". External links have no copy button.
    copyLabel?: string;
};

// "https://www.linkedin.com/in/jane/" -> "linkedin.com/in/jane"
const displayUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

export default function Contact({ data }: Readonly<{ data: ContactInfo }>) {
    const mobile = data.mobile.trim();
    const methods: ContactMethod[] = [
        { label: 'Email', value: data.email, href: `mailto:${data.email}`, icon: Mail, copyLabel: 'email address' },
        { label: 'Mobile', value: mobile, href: `tel:${mobile.replace(/\s+/g, '')}`, icon: Smartphone, copyLabel: 'mobile number' },
        { label: 'LinkedIn', value: displayUrl(data.linkedin), href: data.linkedin, icon: BriefcaseBusiness },
        ...(data.github
            ? [{ label: 'GitHub', value: displayUrl(data.github), href: data.github, icon: CodeXml }]
            : []),
    ];

    return (
        <section id="contact" className="py-8 sm:py-16 bg-white dark:bg-gray-900 text-center print:break-inside-avoid">
            <div className="w-full max-w-5xl mx-auto px-4 sm:px-6">
                <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">
                    Contact
                </h2>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-6 sm:mb-8">
                    Feel free to reach out via
                </p>
                {/* One column on mobile, two on larger screens */}
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 max-w-3xl mx-auto text-left">
                    {methods.map(({ label, value, href, icon: Icon, copyLabel }) => {
                        const isExternal = href.startsWith('http');
                        return (
                            <li
                                key={label}
                                className="flex items-center gap-3 p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 shadow-sm print:break-inside-avoid"
                            >
                                <Icon size={20} aria-hidden="true" className="shrink-0 text-blue-600 dark:text-blue-400" />
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                        {label}
                                    </p>
                                    <a
                                        href={href}
                                        target={isExternal ? '_blank' : undefined}
                                        rel={isExternal ? 'noopener noreferrer' : undefined}
                                        className="font-medium text-blue-700 dark:text-blue-300 hover:underline wrap-anywhere"
                                    >
                                        {value}
                                    </a>
                                </div>
                                {copyLabel && <CopyButton value={value} label={copyLabel} />}
                            </li>
                        );
                    })}
                </ul>
                <DownloadButtons />
            </div>
        </section>
    );
}
