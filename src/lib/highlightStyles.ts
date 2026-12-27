// Shared look for the skill highlighter. Printouts ignore it, so a printed page is never faded.
export const DIMMED_CLASS = 'opacity-50 print:opacity-100';
const MARK_COLORS = 'bg-yellow-200 text-gray-900 dark:bg-yellow-300/25 dark:text-yellow-100';
// A marked word in running text: printed as plain text, without the padding either side
export const MARK_CLASS = `rounded px-0.5 print:px-0 ${MARK_COLORS} print:bg-transparent print:text-inherit`;
// A matched tech tag: printed as a normal grey tag
export const MARK_TAG_CLASS = `${MARK_COLORS} print:bg-gray-100 print:text-gray-700`;
