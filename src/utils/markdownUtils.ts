/**
 * A basic, lightweight markdown to HTML parser for DLO Academy.
 * Supports a subset of markdown common for course content.
 */
export const basicMarkdownToHtml = (markdown: string): string => {
    if (!markdown) return '';

    let html = markdown;

    // 1. Headers (### Header) - check for # first to avoid overlapping
    html = html.replace(/^### (.*$)/gim, '<h3 className="text-xl font-bold mt-6 mb-3">$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2 className="text-2xl font-bold mt-8 mb-4">$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1 className="text-3xl font-black mt-10 mb-6">$1</h1>');

    // 2. Bold (**text**)
    html = html.replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>');

    // 3. Italics (*text*)
    html = html.replace(/\*(.*)\*/gim, '<em>$1</em>');

    // 4. Unordered Lists (- item)
    html = html.replace(/^\- (.*$)/gim, '<ul className="list-disc ml-6 my-4"><li>$1</li></ul>');
    // Fix nested UL elements (very basic merge)
    html = html.replace(/<\/ul>\n<ul className="list-disc ml-6 my-4">/gim, '');

    // 5. Line breaks
    html = html.replace(/\n$/gim, '<br />');

    // 6. Paragraphs (blocks of text separated by newlines)
    // Wrap lines that don't start with < (HTML tags) in <p>
    const lines = html.split('\n');
    const processedLines = lines.map(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('<') && !trimmed.startsWith('#') && !trimmed.startsWith('-')) {
            return `<p className="mb-4 leading-relaxed">${trimmed}</p>`;
        }
        return line;
    });

    return processedLines.join('\n');
};
