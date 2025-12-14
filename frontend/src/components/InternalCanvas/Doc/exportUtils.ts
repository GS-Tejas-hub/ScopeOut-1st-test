import html2pdf from 'html2pdf.js';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';

/**
 * Export editor content to PDF
 */
export const exportToPDF = async (html: string, filename: string = 'document.pdf') => {
  try {
    // Create a temporary container with the HTML content
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    tempDiv.style.width = '210mm'; // A4 width
    tempDiv.style.padding = '20mm';
    tempDiv.style.fontFamily = 'Arial, sans-serif';
    tempDiv.style.fontSize = '12pt';
    tempDiv.style.lineHeight = '1.6';
    tempDiv.style.color = '#000';
    document.body.appendChild(tempDiv);

    const opt = {
      margin: [10, 10, 10, 10],
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };

    await html2pdf().set(opt).from(tempDiv).save();
    document.body.removeChild(tempDiv);
  } catch (error) {
    console.error('Error exporting to PDF:', error);
    throw error;
  }
};

/**
 * Convert HTML to DOCX format
 */
const htmlToDocx = (html: string): Paragraph[] => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const paragraphs: Paragraph[] = [];

  const processNode = (node: Node): void => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      if (text) {
        const parent = node.parentElement;
        const isBold = parent?.tagName === 'STRONG' || parent?.tagName === 'B' || parent?.style.fontWeight === 'bold';
        const isItalic = parent?.tagName === 'EM' || parent?.tagName === 'I' || parent?.style.fontStyle === 'italic';
        const isUnderline = parent?.style.textDecoration?.includes('underline');
        const color = parent?.style.color || undefined;

        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: text,
                bold: isBold,
                italics: isItalic,
                underline: isUnderline ? {} : undefined,
                color: color?.replace('#', ''),
              }),
            ],
          })
        );
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as Element;
      const tagName = element.tagName.toLowerCase();

      if (tagName === 'h1') {
        paragraphs.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [new TextRun(element.textContent || '')],
          })
        );
      } else if (tagName === 'h2') {
        paragraphs.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            children: [new TextRun(element.textContent || '')],
          })
        );
      } else if (tagName === 'h3') {
        paragraphs.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_3,
            children: [new TextRun(element.textContent || '')],
          })
        );
      } else if (tagName === 'h4') {
        paragraphs.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_4,
            children: [new TextRun(element.textContent || '')],
          })
        );
      } else if (tagName === 'p') {
        const alignment = element.style.textAlign;
        let alignmentType: AlignmentType | undefined;
        if (alignment === 'center') alignmentType = AlignmentType.CENTER;
        else if (alignment === 'right') alignmentType = AlignmentType.RIGHT;
        else if (alignment === 'justify') alignmentType = AlignmentType.JUSTIFIED;

        const children: TextRun[] = [];
        Array.from(element.childNodes).forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            const text = child.textContent?.trim();
            if (text) {
              children.push(new TextRun(text));
            }
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            const childEl = child as Element;
            const childTag = childEl.tagName.toLowerCase();
            const text = childEl.textContent?.trim();
            if (text) {
              children.push(
                new TextRun({
                  text: text,
                  bold: childTag === 'strong' || childTag === 'b',
                  italics: childTag === 'em' || childTag === 'i',
                  underline: childEl.style.textDecoration?.includes('underline') ? {} : undefined,
                  color: childEl.style.color?.replace('#', ''),
                })
              );
            }
          }
        });

        if (children.length > 0) {
          paragraphs.push(
            new Paragraph({
              children: children,
              alignment: alignmentType,
            })
          );
        }
      } else if (tagName === 'ul' || tagName === 'ol') {
        const listItems = element.querySelectorAll('li');
        listItems.forEach((li) => {
          paragraphs.push(
            new Paragraph({
              children: [new TextRun(li.textContent || '')],
              bullet: tagName === 'ul' ? { level: 0 } : undefined,
              numbering: tagName === 'ol' ? { reference: 'default-numbering', level: 0 } : undefined,
            })
          );
        });
      } else if (tagName === 'blockquote') {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text: element.textContent || '', italics: true })],
            indent: { left: 720 }, // 0.5 inch
          })
        );
      } else {
        // Process children recursively
        Array.from(element.childNodes).forEach(processNode);
      }
    }
  };

  Array.from(doc.body.childNodes).forEach(processNode);
  return paragraphs;
};

/**
 * Export editor content to DOCX
 */
export const exportToDOCX = async (html: string, filename: string = 'document.docx') => {
  try {
    const paragraphs = htmlToDocx(html);

    const doc = new Document({
      sections: [
        {
          properties: {},
          children: paragraphs.length > 0 ? paragraphs : [new Paragraph({ children: [new TextRun('')] })],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error exporting to DOCX:', error);
    throw error;
  }
};

/**
 * Export editor content to HTML
 */
export const exportToHTML = (html: string, filename: string = 'document.html') => {
  try {
    // Create a complete HTML document with proper styling
    const fullHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Document</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      max-width: 720px;
      margin: 0 auto;
      padding: 40px 56px;
      line-height: 1.7;
      color: #111827;
    }
    h1 {
      font-size: 2.25rem;
      font-weight: 700;
      margin: 0 0 0.75rem 0;
      line-height: 1.2;
      letter-spacing: -0.03em;
    }
    h2 {
      font-size: 1.5rem;
      font-weight: 600;
      margin: 1.5rem 0 0.5rem 0;
      line-height: 1.3;
      letter-spacing: -0.02em;
    }
    h3 {
      font-size: 1.25rem;
      font-weight: 600;
      margin: 1.25rem 0 0.5rem 0;
      line-height: 1.3;
    }
    p {
      margin: 0.5em 0;
    }
    ul, ol {
      padding-left: 1.5em;
      margin: 0.5em 0;
    }
    li {
      margin: 0.25em 0;
    }
    blockquote {
      border-left: 4px solid #2B776E;
      padding-left: 1.5em;
      margin: 1.5em 0;
      font-style: italic;
      color: #4b5563;
      background-color: #f8fafc;
      padding-top: 0.75em;
      padding-bottom: 0.75em;
      border-radius: 0 6px 6px 0;
    }
    code {
      background-color: #f9fafb;
      padding: 3px 8px;
      border-radius: 4px;
      font-family: "SF Mono", "Monaco", "Inconsolata", "Roboto Mono", monospace;
      font-size: 0.9em;
      color: #db2777;
      border: 1px solid #e5e7eb;
    }
    pre {
      background-color: #f9fafb;
      padding: 1em;
      border-radius: 4px;
      overflow-x: auto;
      border: 1px solid #e5e7eb;
    }
    pre code {
      background-color: transparent;
      padding: 0;
      border: none;
    }
    mark {
      background-color: #fef3c7;
      padding: 2px 4px;
      border-radius: 2px;
      color: #92400e;
    }
    a {
      color: #2B776E;
      text-decoration: underline;
    }
  </style>
</head>
<body>
  ${html}
</body>
</html>`;

    const blob = new Blob([fullHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error exporting to HTML:', error);
    throw error;
  }
};

