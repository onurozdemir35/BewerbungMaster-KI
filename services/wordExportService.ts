
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } from "docx";
import saveAs from "file-saver";
import { ResumeData, CoverLetterData } from "../types";

// Helper for invisible borders
const noBorder = {
    top: { style: BorderStyle.NONE, size: 0, color: "auto" },
    bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
    left: { style: BorderStyle.NONE, size: 0, color: "auto" },
    right: { style: BorderStyle.NONE, size: 0, color: "auto" },
    insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "auto" },
    insideVertical: { style: BorderStyle.NONE, size: 0, color: "auto" },
};

export const exportResumeToWord = async (data: ResumeData) => {
  const sections: (Paragraph | Table)[] = [];

  // 1. Header
  sections.push(
    new Paragraph({
      text: data.personalInfo.fullName,
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: `${data.personalInfo.jobTitle}`, bold: true, size: 24 }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: `${data.personalInfo.email} | ${data.personalInfo.phone} | ${data.personalInfo.address}` }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  // Helper to process descriptions with newlines
  const createDescriptionParagraphs = (text: string) => {
      if (!text) return [];
      return text.split('\n').map(line => new Paragraph({
          text: line,
          spacing: { after: 60 }, // Slight spacing between bullet points/lines
          indent: { left: 200 } // Slight indent for visual hierarchy
      }));
  };

  // 2. Dynamic Sections based on order
  data.sectionOrder.forEach(secId => {
      // SUMMARY
      if (secId === 'summary' && data.summary) {
          sections.push(
            new Paragraph({
              text: "PROFIL",
              heading: HeadingLevel.HEADING_2,
              border: { bottom: { color: "000000", space: 1, style: BorderStyle.SINGLE, size: 6 } },
              spacing: { before: 200, after: 200 },
            }),
            new Paragraph({
              text: data.summary,
              spacing: { after: 300 },
            })
          );
      }
      
      // EXPERIENCE
      if (secId === 'experience' && data.experience.length > 0) {
          sections.push(
            new Paragraph({
              text: "BERUFSERFAHRUNG",
              heading: HeadingLevel.HEADING_2,
              border: { bottom: { color: "000000", space: 1, style: BorderStyle.SINGLE, size: 6 } },
              spacing: { before: 300, after: 200 },
            })
          );
          
          data.experience.forEach(exp => {
            // We use a table for layout to ensure the Date stays right and Title stays left without mixing
            const row = new TableRow({
                children: [
                    // Left Column: Position, Company, Location
                    new TableCell({
                        width: { size: 75, type: WidthType.PERCENTAGE },
                        borders: noBorder,
                        children: [
                            new Paragraph({
                                children: [new TextRun({ text: exp.position, bold: true, size: 22 })],
                            }),
                            new Paragraph({
                                children: [new TextRun({ text: `${exp.company}, ${exp.location}`, italics: true })],
                                spacing: { after: 100 }
                            })
                        ],
                    }),
                    // Right Column: Date
                    new TableCell({
                        width: { size: 25, type: WidthType.PERCENTAGE },
                        borders: noBorder,
                        children: [
                            new Paragraph({
                                text: `${exp.startDate} - ${exp.current ? 'Heute' : exp.endDate}`,
                                alignment: AlignmentType.RIGHT,
                                run: { bold: true }
                            })
                        ],
                    }),
                ],
            });

            sections.push(
                new Table({
                    rows: [row],
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    borders: noBorder,
                })
            );

            // Description outside the table row to allow full width and proper spacing
            sections.push(...createDescriptionParagraphs(exp.description));
            
            // Spacer
            sections.push(new Paragraph({ text: "", spacing: { after: 200 } }));
          });
      }

      // EDUCATION
      if (secId === 'education' && data.education.length > 0) {
          sections.push(
            new Paragraph({
              text: "AUSBILDUNG",
              heading: HeadingLevel.HEADING_2,
              border: { bottom: { color: "000000", space: 1, style: BorderStyle.SINGLE, size: 6 } },
              spacing: { before: 300, after: 200 },
            })
          );
          
          data.education.forEach(edu => {
             const row = new TableRow({
                children: [
                    new TableCell({
                        width: { size: 75, type: WidthType.PERCENTAGE },
                        borders: noBorder,
                        children: [
                            new Paragraph({
                                children: [new TextRun({ text: edu.degree, bold: true, size: 22 })],
                            }),
                            new Paragraph({
                                children: [new TextRun({ text: edu.institution, italics: true })],
                                spacing: { after: 100 }
                            })
                        ],
                    }),
                    new TableCell({
                        width: { size: 25, type: WidthType.PERCENTAGE },
                        borders: noBorder,
                        children: [
                            new Paragraph({
                                text: `${edu.startDate} - ${edu.endDate}`,
                                alignment: AlignmentType.RIGHT,
                                run: { bold: true }
                            })
                        ],
                    }),
                ],
            });

            sections.push(
                new Table({
                    rows: [row],
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    borders: noBorder,
                })
            );

            if (edu.description) {
                sections.push(...createDescriptionParagraphs(edu.description));
            }
            sections.push(new Paragraph({ text: "", spacing: { after: 200 } }));
          });
      }

      // SKILLS
      if (secId === 'skills' && data.skills.length > 0) {
          sections.push(
            new Paragraph({
                text: "KENNTNISSE",
                heading: HeadingLevel.HEADING_2,
                border: { bottom: { color: "000000", space: 1, style: BorderStyle.SINGLE, size: 6 } },
                spacing: { before: 300, after: 200 },
            }),
            new Paragraph({
                children: [
                  new TextRun(data.skills.map(s => `${s.name} (${s.level}/5)`).join(", ")),
                ],
                spacing: { after: 100 }
            })
          );
      }

      // LANGUAGES
      if (secId === 'languages' && data.languages.length > 0) {
         sections.push(
            new Paragraph({
                text: "SPRACHEN",
                heading: HeadingLevel.HEADING_2,
                border: { bottom: { color: "000000", space: 1, style: BorderStyle.SINGLE, size: 6 } },
                spacing: { before: 300, after: 200 },
            }),
            new Paragraph({
                children: [
                  new TextRun(data.languages.map(l => `${l.name} (${l.level})`).join(", ")),
                ],
                spacing: { after: 100 }
            })
         );
      }

      // CUSTOM SECTIONS
      const custom = data.customSections.find(s => s.id === secId);
      if (custom) {
         sections.push(
            new Paragraph({
              text: custom.title.toUpperCase(),
              heading: HeadingLevel.HEADING_2,
              border: { bottom: { color: "000000", space: 1, style: BorderStyle.SINGLE, size: 6 } },
              spacing: { before: 300, after: 200 },
            })
         );
         custom.items.forEach(item => {
            const row = new TableRow({
                children: [
                    new TableCell({
                        width: { size: 75, type: WidthType.PERCENTAGE },
                        borders: noBorder,
                        children: [
                            new Paragraph({
                                children: [new TextRun({ text: item.title, bold: true, size: 22 })],
                            }),
                            new Paragraph({
                                children: [new TextRun({ text: item.subtitle, italics: true })],
                                spacing: { after: 100 }
                            })
                        ],
                    }),
                    new TableCell({
                        width: { size: 25, type: WidthType.PERCENTAGE },
                        borders: noBorder,
                        children: [
                            new Paragraph({
                                text: item.dateStr,
                                alignment: AlignmentType.RIGHT,
                                run: { bold: true }
                            })
                        ],
                    }),
                ],
            });

            sections.push(
                new Table({
                    rows: [row],
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    borders: noBorder,
                })
            );

            if (item.description) {
                 sections.push(...createDescriptionParagraphs(item.description));
            }
            sections.push(new Paragraph({ text: "", spacing: { after: 200 } }));
         });
      }
  });


  const doc = new Document({
    sections: [
      {
        properties: {
             page: {
                margin: {
                    top: 1000, // approx 1.7cm
                    bottom: 1000,
                    left: 1200, // approx 2cm
                    right: 1200,
                },
            },
        },
        children: sections,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Lebenslauf_${data.personalInfo.fullName.replace(/\s+/g, '_')}.docx`);
};

export const exportCoverLetterToWord = async (data: CoverLetterData) => {
  const doc = new Document({
    sections: [
      {
        properties: {
             page: {
                margin: {
                    top: 1440, // 2.54cm
                    bottom: 1440,
                    left: 1440,
                    right: 1440,
                },
            },
        },
        children: [
            // Sender Info
            new Paragraph({
                children: [
                    new TextRun({ text: data.senderInfo.fullName, bold: true, size: 28 })
                ],
                alignment: AlignmentType.RIGHT,
            }),
            new Paragraph({
                text: `${data.senderInfo.address}`,
                alignment: AlignmentType.RIGHT,
            }),
            new Paragraph({
                text: `${data.senderInfo.email} | ${data.senderInfo.phone}`,
                alignment: AlignmentType.RIGHT,
                spacing: { after: 600 }
            }),

            // Recipient Info
            new Paragraph({ text: data.recipientCompany, spacing: { before: 200 } }),
            new Paragraph({ text: data.recipientName }),
            ...data.recipientAddress.split('\n').map(line => new Paragraph({ text: line })),
            
            // Date (Dynamic today)
            new Paragraph({
                text: `${data.senderInfo.birthPlace || 'Berlin'}, ${new Date().toLocaleDateString('de-DE')}`,
                alignment: AlignmentType.RIGHT,
                spacing: { before: 400, after: 400 }
            }),

            // Subject
            new Paragraph({
                children: [
                    new TextRun({ text: data.subject, bold: true })
                ],
                spacing: { after: 300 }
            }),

            // Content
            ...data.content.split('\n').map(line => new Paragraph({
                text: line,
                spacing: { after: 120 } // Slightly tighter line spacing for paragraphs
            })),
            
             new Paragraph({
                children: [
                    new TextRun({ text: "Anlagen: Lebenslauf, Zeugnisse", color: "666666" })
                ],
                spacing: { before: 800 },
            }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Anschreiben_${data.senderInfo.fullName.replace(/\s+/g, '_')}.docx`);
};
