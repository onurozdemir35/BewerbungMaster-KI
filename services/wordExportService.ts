
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } from "docx";
import saveAs from "file-saver";
import { ResumeData, CoverLetterData } from "../types";

// Helper for standard spacing
const createSpacer = () => new Paragraph({ text: "", spacing: { after: 200 } });

export const exportResumeToWord = async (data: ResumeData) => {
  const sections: Paragraph[] = [];

  // 1. Header
  sections.push(
    new Paragraph({
      text: data.personalInfo.fullName,
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: `${data.personalInfo.jobTitle} | `, bold: true }),
        new TextRun(`${data.personalInfo.email} | ${data.personalInfo.phone}`),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
    }),
    new Paragraph({
      text: data.personalInfo.address,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  // 2. Dynamic Sections based on order
  data.sectionOrder.forEach(secId => {
      // SUMMARY
      if (secId === 'summary' && data.summary) {
          sections.push(
            new Paragraph({
              text: "PROFIL",
              heading: HeadingLevel.HEADING_2,
              border: { bottom: { color: "auto", space: 1, style: BorderStyle.SINGLE, size: 6 } },
              spacing: { after: 200 },
            }),
            new Paragraph({
              text: data.summary,
              spacing: { after: 400 },
            })
          );
      }
      
      // EXPERIENCE
      if (secId === 'experience' && data.experience.length > 0) {
          sections.push(
            new Paragraph({
              text: "BERUFSERFAHRUNG",
              heading: HeadingLevel.HEADING_2,
              border: { bottom: { color: "auto", space: 1, style: BorderStyle.SINGLE, size: 6 } },
              spacing: { after: 200 },
            })
          );
          data.experience.forEach(exp => {
            sections.push(
                new Paragraph({
                  children: [
                    new TextRun({ text: exp.position, bold: true, size: 28 }),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: exp.company, italics: true }),
                    new TextRun({ text: `  |  ${exp.location}` }),
                    new TextRun({ text: `\t${exp.startDate} - ${exp.current ? 'Heute' : exp.endDate}`, bold: true }),
                  ],
                  tabStops: [
                    { type: "right", position: 9000 }
                  ]
                }),
                new Paragraph({
                  text: exp.description,
                  spacing: { before: 100, after: 300 },
                })
            );
          });
      }

      // EDUCATION
      if (secId === 'education' && data.education.length > 0) {
          sections.push(
            new Paragraph({
              text: "AUSBILDUNG",
              heading: HeadingLevel.HEADING_2,
              border: { bottom: { color: "auto", space: 1, style: BorderStyle.SINGLE, size: 6 } },
              spacing: { before: 200, after: 200 },
            })
          );
          data.education.forEach(edu => {
             sections.push(
                new Paragraph({
                  children: [
                    new TextRun({ text: edu.degree, bold: true, size: 28 }),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({ text: edu.institution, italics: true }),
                    new TextRun({ text: `\t${edu.startDate} - ${edu.endDate}`, bold: true }),
                  ],
                  tabStops: [
                    { type: "right", position: 9000 }
                  ]
                }),
                ...(edu.description ? [new Paragraph({ text: edu.description, spacing: { after: 200 } })] : [createSpacer()])
             );
          });
      }

      // SKILLS
      if (secId === 'skills' && data.skills.length > 0) {
          sections.push(
            new Paragraph({
                text: "KENNTNISSE",
                heading: HeadingLevel.HEADING_2,
                border: { bottom: { color: "auto", space: 1, style: BorderStyle.SINGLE, size: 6 } },
                spacing: { before: 200, after: 200 },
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
                border: { bottom: { color: "auto", space: 1, style: BorderStyle.SINGLE, size: 6 } },
                spacing: { before: 200, after: 200 },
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
              border: { bottom: { color: "auto", space: 1, style: BorderStyle.SINGLE, size: 6 } },
              spacing: { before: 200, after: 200 },
            })
         );
         custom.items.forEach(item => {
            sections.push(
               new Paragraph({
                children: [
                  new TextRun({ text: item.title, bold: true, size: 28 }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({ text: item.subtitle, italics: true }),
                  new TextRun({ text: `\t${item.dateStr}`, bold: true }),
                ],
                tabStops: [
                  { type: "right", position: 9000 }
                ]
              }),
              new Paragraph({
                text: item.description,
                spacing: { before: 100, after: 300 },
              })
            );
         });
      }
  });


  const doc = new Document({
    sections: [
      {
        properties: {},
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
        properties: {},
        children: [
            // Sender Info
            new Paragraph({
                children: [
                    new TextRun({ text: data.senderInfo.fullName, bold: true })
                ],
                alignment: AlignmentType.RIGHT,
            }),
            new Paragraph({
                text: `${data.senderInfo.address}\n${data.senderInfo.email} | ${data.senderInfo.phone}`,
                alignment: AlignmentType.RIGHT,
                spacing: { after: 600 }
            }),

            // Recipient Info
            new Paragraph({ text: data.recipientCompany }),
            new Paragraph({ text: data.recipientName }),
            new Paragraph({ text: data.recipientAddress, spacing: { after: 400 } }),

            // Date (Dynamic today)
            new Paragraph({
                text: `${data.senderInfo.birthPlace || 'Berlin'}, ${new Date().toLocaleDateString('de-DE')}`,
                alignment: AlignmentType.RIGHT,
                spacing: { after: 400 }
            }),

            // Subject
            new Paragraph({
                children: [
                    new TextRun({ text: data.subject, bold: true })
                ],
                heading: HeadingLevel.HEADING_3,
                spacing: { after: 400 }
            }),

            // Content
            new Paragraph({
                text: data.salutation,
                spacing: { after: 200 }
            }),
            new Paragraph({
                text: data.content,
                spacing: { after: 400 }
            }),

            // Closing
            new Paragraph({
                text: "Mit freundlichen Grüßen,",
                spacing: { after: 800 } // Space for signature
            }),
            new Paragraph({
                children: [
                    new TextRun({ text: data.senderInfo.fullName, bold: true })
                ]
            }),
            
             new Paragraph({
                children: [
                    new TextRun({ text: "Anlagen", color: "808080" })
                ],
                spacing: { before: 600 },
            }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Anschreiben_${data.senderInfo.fullName.replace(/\s+/g, '_')}.docx`);
};
