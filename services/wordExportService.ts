
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle, ImageRun, IBorderOptions } from "docx";
import saveAs from "file-saver";
import { ResumeData, CoverLetterData } from "../types";

// Helper to convert Base64 Data URI to Uint8Array for docx images
const convertDataURIToBinary = (dataURI: string): Uint8Array | null => {
  try {
    if (!dataURI || !dataURI.includes('base64,')) return null;
    const base64Index = dataURI.indexOf(';base64,') + ';base64,'.length;
    const base64 = dataURI.substring(base64Index);
    const raw = atob(base64);
    const rawLength = raw.length;
    const array = new Uint8Array(new ArrayBuffer(rawLength));
    for (let i = 0; i < rawLength; i++) {
      array[i] = raw.charCodeAt(i);
    }
    return array;
  } catch (e) {
    console.error("Image conversion failed", e);
    return null;
  }
};

const getImageType = (dataURI: string): "png" | "jpg" => {
    if (dataURI && (dataURI.includes('image/jpeg') || dataURI.includes('image/jpg'))) {
        return "jpg";
    }
    return "png";
};

// Invisible border style
const invisibleBorder: IBorderOptions = { style: BorderStyle.NONE, size: 0, color: "auto" };
const tableNoBorders = {
    top: invisibleBorder,
    bottom: invisibleBorder,
    left: invisibleBorder,
    right: invisibleBorder,
    insideHorizontal: invisibleBorder,
    insideVertical: invisibleBorder,
};

// Helper to parse text into bullet points or paragraphs
const createRichText = (text: string): Paragraph[] => {
    if (!text) return [];
    return text.split('\n').map(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('•') || trimmed.startsWith('-') || trimmed.startsWith('*')) {
            // Remove the bullet char for the cleaner look
            const cleanLine = trimmed.replace(/^[•\-*]\s*/, '');
            return new Paragraph({
                text: cleanLine,
                bullet: { level: 0 }, // Actual Word bullet point
                spacing: { after: 50 }
            });
        }
        return new Paragraph({
            text: trimmed,
            spacing: { after: 80 }
        });
    });
};

export const exportResumeToWord = async (data: ResumeData) => {
  const sections: (Paragraph | Table)[] = [];

  // --- 1. HEADER SECTION ---
  // Check for Photo
  const photoData = convertDataURIToBinary(data.personalInfo.photoUrl || "");
  
  if (photoData) {
      // Layout with Photo: 2 Column Table
      const headerRow = new TableRow({
          children: [
              // Col 1: Text Info
              new TableCell({
                  width: { size: 75, type: WidthType.PERCENTAGE },
                  borders: tableNoBorders,
                  children: [
                      new Paragraph({
                          text: data.personalInfo.fullName.toUpperCase(),
                          heading: HeadingLevel.TITLE,
                          spacing: { after: 100 },
                      }),
                      new Paragraph({
                          children: [new TextRun({ text: data.personalInfo.jobTitle, bold: true, size: 24, color: "555555" })],
                          spacing: { after: 200 },
                      }),
                      new Paragraph({ text: data.personalInfo.email }),
                      new Paragraph({ text: data.personalInfo.phone }),
                      new Paragraph({ text: data.personalInfo.address }),
                  ],
                  verticalAlign: "center"
              }),
              // Col 2: Photo
              new TableCell({
                  width: { size: 25, type: WidthType.PERCENTAGE },
                  borders: tableNoBorders,
                  children: [
                      new Paragraph({
                          children: [
                              new ImageRun({
                                  data: photoData,
                                  transformation: { width: 100, height: 100 }, // Fixed size passport photo
                                  type: getImageType(data.personalInfo.photoUrl || "")
                              }),
                          ],
                          alignment: AlignmentType.RIGHT,
                      })
                  ],
                  verticalAlign: "center"
              })
          ]
      });

      sections.push(new Table({
          rows: [headerRow],
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: tableNoBorders
      }));
  } else {
      // Layout without Photo: Centered Text
      sections.push(
        new Paragraph({
          text: data.personalInfo.fullName.toUpperCase(),
          heading: HeadingLevel.TITLE,
          alignment: AlignmentType.CENTER,
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [new TextRun({ text: data.personalInfo.jobTitle, bold: true, size: 24, color: "555555" })],
          alignment: AlignmentType.CENTER,
          spacing: { after: 100 },
        }),
        new Paragraph({
          text: `${data.personalInfo.email} | ${data.personalInfo.phone} | ${data.personalInfo.address}`,
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
        })
      );
  }

  sections.push(new Paragraph({ text: "", spacing: { after: 400 } })); // Spacer

  // --- 2. DYNAMIC SECTIONS ---
  data.sectionOrder.forEach(secId => {
      // Helper for Section Titles
      const createSectionTitle = (title: string) => new Paragraph({
          children: [new TextRun({ text: title.toUpperCase(), bold: true, size: 24 })],
          border: { bottom: { color: "000000", space: 6, style: BorderStyle.SINGLE, size: 6 } }, // Added space: 6
          spacing: { before: 200, after: 200 },
      });

      // SUMMARY
      if (secId === 'summary' && data.summary) {
          sections.push(createSectionTitle("PROFIL"));
          sections.push(new Paragraph({ text: data.summary, spacing: { after: 300 } }));
      }

      // EXPERIENCE & EDUCATION (Using Tables for layout stability)
      if ((secId === 'experience' && data.experience.length > 0) || (secId === 'education' && data.education.length > 0)) {
          const title = secId === 'experience' ? "BERUFSERFAHRUNG" : "AUSBILDUNG";
          const items: any[] = secId === 'experience' ? data.experience : data.education;

          sections.push(createSectionTitle(title));

          items.forEach(item => {
              const mainTitle = item.position || item.degree;
              const subTitle = item.company || item.institution;
              const dateStr = item.startDate ? `${item.startDate} - ${item.current ? 'Heute' : item.endDate}` : item.dateStr;

              // Row for Title and Date
              const row = new TableRow({
                  children: [
                      new TableCell({
                          width: { size: 75, type: WidthType.PERCENTAGE },
                          borders: tableNoBorders,
                          children: [
                              new Paragraph({
                                  children: [new TextRun({ text: mainTitle, bold: true, size: 22 })],
                              }),
                              new Paragraph({
                                  children: [new TextRun({ text: `${subTitle}${item.location ? ', ' + item.location : ''}`, italics: true })],
                              })
                          ],
                      }),
                      new TableCell({
                          width: { size: 25, type: WidthType.PERCENTAGE },
                          borders: tableNoBorders,
                          children: [
                              new Paragraph({
                                  text: dateStr,
                                  alignment: AlignmentType.RIGHT,
                                  run: { bold: true }
                              })
                          ],
                      }),
                  ],
              });

              sections.push(new Table({ rows: [row], width: { size: 100, type: WidthType.PERCENTAGE }, borders: tableNoBorders }));
              
              if (item.description) {
                  sections.push(...createRichText(item.description));
              }
              
              sections.push(new Paragraph({ text: "", spacing: { after: 200 } }));
          });
      }

      // SKILLS
      if (secId === 'skills' && data.skills.length > 0) {
          sections.push(createSectionTitle("KENNTNISSE"));
          const skillsText = data.skills.map(s => `${s.name} (${s.level}/5)`).join(", ");
          sections.push(new Paragraph({ text: skillsText, spacing: { after: 200 } }));
      }

      // LANGUAGES
      if (secId === 'languages' && data.languages.length > 0) {
          sections.push(createSectionTitle("SPRACHEN"));
          data.languages.forEach(l => {
              sections.push(new Paragraph({ text: `${l.name} - ${l.level}`, bullet: { level: 0 } }));
          });
          sections.push(new Paragraph({ text: "", spacing: { after: 200 } }));
      }

      // CUSTOM SECTIONS
      const custom = data.customSections.find(s => s.id === secId);
      if (custom && custom.items.length > 0) {
          sections.push(createSectionTitle(custom.title));
          custom.items.forEach(item => {
               const row = new TableRow({
                  children: [
                      new TableCell({
                          width: { size: 75, type: WidthType.PERCENTAGE },
                          borders: tableNoBorders,
                          children: [
                              new Paragraph({ children: [new TextRun({ text: item.title, bold: true })] }),
                              new Paragraph({ children: [new TextRun({ text: item.subtitle, italics: true })] })
                          ],
                      }),
                      new TableCell({
                          width: { size: 25, type: WidthType.PERCENTAGE },
                          borders: tableNoBorders,
                          children: [
                              new Paragraph({ text: item.dateStr || "", alignment: AlignmentType.RIGHT })
                          ],
                      }),
                  ],
              });
              sections.push(new Table({ rows: [row], width: { size: 100, type: WidthType.PERCENTAGE }, borders: tableNoBorders }));
              if(item.description) sections.push(...createRichText(item.description));
              sections.push(new Paragraph({ text: "", spacing: { after: 200 } }));
          });
      }
  });

  const doc = new Document({
    sections: [{
        properties: {
            page: {
                margin: { top: 1000, bottom: 1000, left: 1200, right: 1200 }, // Standard A4 margins
            },
        },
        children: sections,
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Lebenslauf_${data.personalInfo.fullName.replace(/\s+/g, '_')}.docx`);
};

export const exportCoverLetterToWord = async (data: CoverLetterData) => {
  const elements: (Paragraph | Table)[] = [];

  // Sender Info (Right Aligned)
  elements.push(
      new Paragraph({ text: data.senderInfo.fullName, heading: HeadingLevel.HEADING_1, alignment: AlignmentType.RIGHT }),
      new Paragraph({ text: data.senderInfo.address, alignment: AlignmentType.RIGHT }),
      new Paragraph({ text: `${data.senderInfo.email} | ${data.senderInfo.phone}`, alignment: AlignmentType.RIGHT, spacing: { after: 400 } })
  );

  // Recipient Block (Left)
  elements.push(
      new Paragraph({ text: data.recipientCompany, spacing: { before: 200 } }),
      new Paragraph({ text: data.recipientName }),
      ...data.recipientAddress.split('\n').map(l => new Paragraph({ text: l })),
      new Paragraph({ text: "", spacing: { after: 400 } })
  );

  // Date
  elements.push(
      new Paragraph({
          text: `${data.senderInfo.birthPlace || 'Berlin'}, ${new Date().toLocaleDateString('de-DE')}`,
          alignment: AlignmentType.RIGHT,
          spacing: { after: 400 }
      })
  );

  // Subject
  elements.push(
      new Paragraph({
          children: [new TextRun({ text: data.subject, bold: true })],
          spacing: { after: 300 }
      })
  );

  // Content (Split by newlines for paragraphs)
  data.content.split('\n').forEach(line => {
      const trimmed = line.trim();
      if(trimmed) {
          elements.push(new Paragraph({ text: trimmed, spacing: { after: 120 } }));
      } else {
          // Empty line spacing
          elements.push(new Paragraph({ text: "", spacing: { after: 60 } }));
      }
  });

  // Signature
  let sigData: Uint8Array | null = null;
  if(data.senderInfo.signatureUrl) {
      sigData = convertDataURIToBinary(data.senderInfo.signatureUrl);
      if(sigData) {
          elements.push(new Paragraph({
              children: [new ImageRun({ 
                  data: sigData, 
                  transformation: { width: 150, height: 60 },
                  type: getImageType(data.senderInfo.signatureUrl)
              })],
              spacing: { before: 200 }
          }));
      }
  }
  
  // Name below signature
  elements.push(new Paragraph({ text: data.senderInfo.fullName, spacing: { before: sigData ? 50 : 400 } }));

  // Footer / Anlagen
  elements.push(
      new Paragraph({
          children: [new TextRun({ text: "Anlagen: Lebenslauf, Zeugnisse", color: "666666" })],
          spacing: { before: 600 },
      })
  );

  const doc = new Document({
    sections: [{
        properties: {
            page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } },
        },
        children: elements,
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Anschreiben_${data.senderInfo.fullName.replace(/\s+/g, '_')}.docx`);
};
