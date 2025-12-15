
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

/**
 * Generates a PDF from a specific HTML element.
 * @param elementId The DOM ID of the element to render.
 * @param fileName The name of the output file.
 */
export const exportToPdf = async (elementId: string, fileName: string) => {
  const element = document.getElementById(elementId);
  
  if (!element) {
    console.error(`Element with id ${elementId} not found`);
    alert("Fehler: Dokumentvorschau nicht gefunden. Bitte stellen Sie sicher, dass die Vorschau sichtbar ist.");
    return;
  }

  // Visual feedback cursor
  const originalCursor = document.body.style.cursor;
  document.body.style.cursor = 'wait';

  try {
    // Generate Canvas from DOM
    // Scale 2 provides better resolution for text
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true, // Important for external images if headers allow
      logging: false,
      backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/png');
    
    // A4 Dimensions in mm
    const pdfWidth = 210;
    const pdfHeight = 297;
    
    // Create PDF (Portrait, mm, A4)
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    // Calculate aspect ratio to fit width exactly
    const imgProps = pdf.getImageProperties(imgData);
    const pdfImgHeight = (imgProps.height * pdfWidth) / imgProps.width;

    // Add image to PDF
    // If the content is longer than one page (e.g. folder view), handle multiple pages
    let heightLeft = pdfImgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfImgHeight);
    heightLeft -= pdfHeight;

    // Multi-page logic (simple slice for long continuous divs)
    while (heightLeft > 0) {
      position = heightLeft - pdfImgHeight; // Shift up
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfImgHeight);
      heightLeft -= pdfHeight;
    }

    pdf.save(`${fileName}.pdf`);

  } catch (error) {
    console.error("PDF Export Error:", error);
    alert("Fehler beim Erstellen des PDFs. Bitte versuchen Sie es erneut.");
  } finally {
    document.body.style.cursor = originalCursor;
  }
};
