import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export async function downloadPdf(element, filename = "document.pdf") {
  if (!element) return;

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    logging: false,
    backgroundColor: "#ffffff",
  });

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF("p", "mm", "a4");
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;
  const usableWidth = pdfWidth - margin * 2;
  const usableHeight = pdfHeight - margin * 2;

  const imgRatio = canvas.height / canvas.width;
  let imgWidth = usableWidth;
  let imgHeight = imgWidth * imgRatio;

  let y = margin;
  if (imgHeight <= usableHeight) {
    pdf.addImage(imgData, "PNG", margin, y, imgWidth, imgHeight);
  } else {
    const pageImgHeight = usableHeight / imgHeight;
    const totalPages = Math.ceil(imgHeight / usableHeight);
    for (let i = 0; i < totalPages; i++) {
      if (i > 0) pdf.addPage();
      const srcY = i * usableHeight;
      const srcHeight = Math.min(usableHeight, imgHeight - srcY);
      pdf.addImage(
        imgData,
        "PNG",
        margin,
        margin - srcY * (imgWidth / canvas.width),
        imgWidth,
        imgHeight
      );
    }
  }

  pdf.save(filename);
}
