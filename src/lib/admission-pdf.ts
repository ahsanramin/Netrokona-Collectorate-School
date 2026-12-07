/* ============================================================================
 * lib/admission-pdf.ts
 * Premium admission application PDF for Netrokona Collectorate School.
 *
 * The generated document contains:
 *   1. A branded admission application report
 *   2. Student, guardian, academic, contact and address information
 *   3. A document checklist
 *   4. Guardian declaration and office-use signature areas
 *   5. One full A4 page for every uploaded document image
 *
 * Uploaded images are fetched through the school backend image proxy,
 * rendered at approximately 200 DPI, adaptively sharpened and embedded
 * without jsPDF recompression. Aspect ratios are always preserved.
 * ========================================================================== */

export type AdmissionForPDF = {
  _id: string;
  studentName: string;
  fatherName: string;
  motherName: string;
  birthDate: string;
  bloodGroup: string;
  classApplyingFor: string;
  previousClass: string;
  phone: string;
  email: string;
  currentAddress: string;
  permanentAddress: string;
  birthCertificateImage?: string;
  previousSchoolCertificateImage?: string;
  passportPhotosImage?: string;
  parentNidImage?: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;

  // Optional fields are accepted so richer admission records can be printed
  // without changing existing callers.
  gender?: string;
  religion?: string;
  nationality?: string;
  previousSchool?: string;
  guardianName?: string;
  guardianPhone?: string;
  guardianEmail?: string;
  guardianOccupation?: string;
  session?: string;
  academicYear?: string;
  group?: string;
  shift?: string;
  section?: string;
  roll?: string;
  notes?: string; trackingId?:string; paymentStatus?:string; applicationFee?:number; department?:string; medium?:string; level?:string; maritalStatus?:string; birthCertificateNumber?:string; profileImage?:string; fatherPhone?:string; fatherNid?:string; fatherImage?:string; motherPhone?:string; motherNid?:string; motherImage?:string; guardianType?:string; guardianRelation?:string; fatherOccupation?:string; parentLandAmount?:number; guardianYearlyIncome?:number; studentCategory?:string; quota?:string; presentDivision?:string; presentDistrict?:string; presentUpazila?:string; presentPostOffice?:string; presentAddress?:string; permanentDivision?:string; permanentDistrict?:string; permanentUpazila?:string; permanentPostOffice?:string; permanentAddressDetail?:string;
};

const SCHOOL = {
  name: "Netrokona Collectorate School",
  shortName: "Netrokona Collectorate",
  tagline:
    "The Only Secondary School Run by Netrokona District Administration",
  motto: "Knowledge · Discipline · Service",
  eiin: "138346",
  established: "2016",
  classes: "Classes 6–10",
  address:
    "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward No. 07), Netrokona 2400, Mymensingh Division, Bangladesh",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  website: "https://netrokona-collectorate-school.vercel.app",
  logoUrl: "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg",
} as const;

const COLORS = {
  navy: [8, 47, 73] as const,
  navyDeep: [4, 32, 52] as const,
  emerald: [5, 150, 105] as const,
  emeraldDark: [4, 120, 87] as const,
  emeraldSoft: [236, 253, 245] as const,
  gold: [180, 83, 9] as const,
  goldSoft: [255, 251, 235] as const,
  cream: [255, 253, 247] as const,
  ink: [30, 41, 59] as const,
  muted: [100, 116, 139] as const,
  faint: [148, 163, 184] as const,
  border: [203, 213, 225] as const,
  white: [255, 255, 255] as const,
  red: [220, 38, 38] as const,
  amber: [217, 119, 6] as const,
};

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const REPORT_MARGIN_MM = 14;
const DOCUMENT_PAGE_MARGIN_MM = 8;
const DOCUMENT_HEADER_HEIGHT_MM = 27;
const DOCUMENT_FOOTER_RESERVE_MM = 18;
const TARGET_DPI = 200;
const PX_PER_MM = TARGET_DPI / 25.4;
const JPEG_QUALITY = 0.95;

type PdfImageFormat = "JPEG" | "PNG";
type PreparedImage = { data: string; format: PdfImageFormat };
type DocumentItem = {
  label: string;
  description: string;
  url?: string;
  base64: string | null;
};

/* ============================================================================
 * VALUE HELPERS
 * ========================================================================== */

function clean(value?: string | null): string {
  const text = value?.trim();
  return text ? text : "—";
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function calculateAge(value?: string): string {
  if (!value) return "—";
  const birth = new Date(value);
  if (Number.isNaN(birth.getTime())) return "—";

  const today = new Date();
  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  if (today.getDate() < birth.getDate()) months -= 1;
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years < 0) return "—";
  return `${years} years ${months} months`;
}

function statusPresentation(status?: string): {
  label: string;
  color: readonly [number, number, number];
} {
  switch ((status || "pending").toLowerCase()) {
    case "approved":
    case "accepted":
    case "admitted":
      return { label: "APPROVED", color: COLORS.emerald };
    case "rejected":
    case "declined":
      return { label: "REJECTED", color: COLORS.red };
    case "review":
    case "under-review":
    case "under_review":
      return { label: "UNDER REVIEW", color: COLORS.navy };
    default:
      return { label: "PENDING", color: COLORS.amber };
  }
}

function safeFilePart(value: string, fallback: string): string {
  return (
    value
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || fallback
  );
}

/* ============================================================================
 * IMAGE HELPERS
 * ========================================================================== */

function getProxyBaseUrl(): string {
  // Browser requests go through the frontend origin in production. Vercel
  // rewrites /api/* to the backend, avoiding cross-site cookie/CORS issues.
  if (
    typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    return window.location.origin;
  }

  return (
    process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV === "production"
      ? "https://ncs-collectorate-server.vercel.app"
      : "http://localhost:5000")
  ).replace(/\/+$/, "");
}

async function urlToBase64(
  url?: string,
  timeoutMs = 20_000
): Promise<string | null> {
  if (!url) return null;

  const proxyUrl = `${getProxyBaseUrl()}/api/proxy/image?url=${encodeURIComponent(url)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(proxyUrl, {
      method: "GET",
      headers: { Accept: "image/*" },
      credentials: "include",
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const blob = await response.blob();
    if (!blob.type.startsWith("image/")) {
      return null;
    }

    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("Could not convert image to a data URL"));
      };
      reader.onerror = () =>
        reject(reader.error || new Error("Failed to read image data"));
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function getImageDimensions(
  src: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      if (!image.naturalWidth || !image.naturalHeight) {
        reject(new Error("Image has invalid dimensions"));
        return;
      }
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => reject(new Error("Unable to read image dimensions"));
    image.src = src;
  });
}

function getOriginalFormat(base64: string): PdfImageFormat {
  const normalized = base64.slice(0, 80).toLowerCase();
  if (normalized.includes("image/png")) return "PNG";
  return "JPEG";
}

function applyAdaptiveUnsharpMask(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  upscaleRatio: number
): void {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  let amount: number;
  if (upscaleRatio <= 0.25) amount = 0.25;
  else if (upscaleRatio <= 1) amount = 0.55;
  else if (upscaleRatio < 2) amount = 0.9;
  else amount = 1.25;

  const pixelCount = width * height;
  const stride = 4 * Math.max(1, Math.floor(pixelCount / 5000));
  let nearBinary = 0;
  let sampled = 0;

  for (let i = 0; i < data.length; i += stride) {
    const luminance =
      0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (luminance > 230 || luminance < 25) nearBinary += 1;
    sampled += 1;
  }

  if (sampled > 0 && nearBinary / sampled > 0.55) amount *= 0.5;
  if (amount < 0.05) return;

  const blurred = new Uint8ClampedArray(data.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let red = 0;
      let green = 0;
      let blue = 0;
      let count = 0;

      for (let ky = -1; ky <= 1; ky += 1) {
        for (let kx = -1; kx <= 1; kx += 1) {
          const ny = Math.min(height - 1, Math.max(0, y + ky));
          const nx = Math.min(width - 1, Math.max(0, x + kx));
          const index = (ny * width + nx) * 4;
          red += data[index];
          green += data[index + 1];
          blue += data[index + 2];
          count += 1;
        }
      }

      const index = (y * width + x) * 4;
      blurred[index] = red / count;
      blurred[index + 1] = green / count;
      blurred[index + 2] = blue / count;
      blurred[index + 3] = data[index + 3];
    }
  }

  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, Math.max(0, data[i] + amount * (data[i] - blurred[i])));
    data[i + 1] = Math.min(
      255,
      Math.max(0, data[i + 1] + amount * (data[i + 1] - blurred[i + 1]))
    );
    data[i + 2] = Math.min(
      255,
      Math.max(0, data[i + 2] + amount * (data[i + 2] - blurred[i + 2]))
    );
  }

  ctx.putImageData(imageData, 0, 0);
}

async function optimizeImageForPDF(
  base64: string,
  targetWidthMm: number,
  targetHeightMm: number
): Promise<PreparedImage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvasWidth = Math.max(1, Math.round(targetWidthMm * PX_PER_MM));
      const canvasHeight = Math.max(1, Math.round(targetHeightMm * PX_PER_MM));
      const canvas = document.createElement("canvas");
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) {
        reject(new Error("Canvas 2D context is unavailable"));
        return;
      }

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);

      const sourcePixels = img.naturalWidth * img.naturalHeight;
      const targetPixels = canvasWidth * canvasHeight;
      const upscaleRatio = sourcePixels > 0 ? targetPixels / sourcePixels : 1;

      try {
        applyAdaptiveUnsharpMask(ctx, canvasWidth, canvasHeight, upscaleRatio);
      } catch (error) {
      }

      const format = getOriginalFormat(base64);
      resolve(
        format === "PNG"
          ? { data: canvas.toDataURL("image/png"), format: "PNG" }
          : {
              data: canvas.toDataURL("image/jpeg", JPEG_QUALITY),
              format: "JPEG",
            }
      );
    };
    img.onerror = () =>
      reject(new Error("Unable to decode image for PDF optimization"));
    img.src = base64;
  });
}

function computeDrawSizeMm(
  sourceWidthPx: number,
  sourceHeightPx: number,
  availableWidthMm: number,
  availableHeightMm: number
): { widthMm: number; heightMm: number } {
  const scale = Math.min(
    availableWidthMm / sourceWidthPx,
    availableHeightMm / sourceHeightPx
  );
  return {
    widthMm: sourceWidthPx * scale,
    heightMm: sourceHeightPx * scale,
  };
}

/* ============================================================================
 * MAIN PDF GENERATOR
 * ========================================================================== */

export async function generateAdmissionPDF(
  data: AdmissionForPDF
): Promise<void> {
  const { jsPDF } = await import("jspdf");

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: false,
    hotfixes: ["px_scaling"],
  });

  doc.setProperties({
    title: `${SCHOOL.name} Admission Application - ${clean(data.studentName)}`,
    subject: `Admission application for ${clean(data.classApplyingFor)}`,
    author: SCHOOL.name,
    creator: SCHOOL.name,
    keywords: `admission, ${SCHOOL.name}, EIIN ${SCHOOL.eiin}`,
  });

  const pageWidth = A4_WIDTH_MM;
  const pageHeight = A4_HEIGHT_MM;
  const margin = REPORT_MARGIN_MM;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  const setColor = (
    setter: "text" | "fill" | "draw",
    color: readonly [number, number, number]
  ) => {
    if (setter === "text") doc.setTextColor(color[0], color[1], color[2]);
    if (setter === "fill") doc.setFillColor(color[0], color[1], color[2]);
    if (setter === "draw") doc.setDrawColor(color[0], color[1], color[2]);
  };

  const drawReportBackground = () => {
    setColor("fill", COLORS.cream);
    doc.rect(0, 0, pageWidth, pageHeight, "F");
    setColor("fill", COLORS.navyDeep);
    doc.rect(0, 0, pageWidth, 4, "F");
    setColor("fill", COLORS.gold);
    doc.rect(0, 4, pageWidth, 1.2, "F");
  };

  const addContinuationHeader = () => {
    drawReportBackground();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    setColor("text", COLORS.navy);
    doc.text(SCHOOL.name.toUpperCase(), margin, 13);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    setColor("text", COLORS.muted);
    doc.text(
      `EIIN ${SCHOOL.eiin}  ·  Admission Application  ·  ${clean(data.studentName)}`,
      margin,
      17.5
    );
    setColor("draw", COLORS.border);
    doc.setLineWidth(0.25);
    doc.line(margin, 20, pageWidth - margin, 20);
    y = 26;
  };

  const addPageIfNeeded = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 18) {
      doc.addPage("a4", "portrait");
      addContinuationHeader();
    }
  };

  /* ------------------------------------------------------------------------
   * COVER HEADER
   * ---------------------------------------------------------------------- */
  drawReportBackground();

  setColor("fill", COLORS.navy);
  doc.roundedRect(margin, 11, contentWidth, 39, 3, 3, "F");
  setColor("fill", COLORS.emerald);
  doc.roundedRect(margin, 47.2, contentWidth, 2.8, 1.2, 1.2, "F");

  let headerTextX = margin + 7;
  const logoBase64 = await urlToBase64(SCHOOL.logoUrl);

  if (logoBase64) {
    try {
      const dimensions = await getImageDimensions(logoBase64);
      const maxLogoDimension = 27;
      const scale = Math.min(
        maxLogoDimension / dimensions.width,
        maxLogoDimension / dimensions.height
      );
      const logoWidth = dimensions.width * scale;
      const logoHeight = dimensions.height * scale;
      const optimizedLogo = await optimizeImageForPDF(
        logoBase64,
        logoWidth,
        logoHeight
      );

      setColor("fill", COLORS.white);
      doc.circle(margin + 17.5, 30.5, 15.5, "F");
      doc.addImage(
        optimizedLogo.data,
        optimizedLogo.format,
        margin + 17.5 - logoWidth / 2,
        30.5 - logoHeight / 2,
        logoWidth,
        logoHeight,
        undefined,
        "NONE"
      );
      headerTextX = margin + 38;
    } catch (error) {
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  setColor("text", COLORS.white);
  doc.text("NETROKONA COLLECTORATE SCHOOL", headerTextX, 23);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(209, 250, 229);
  doc.text(SCHOOL.tagline, headerTextX, 29, {
    maxWidth: pageWidth - margin - headerTextX - 3,
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(253, 224, 171);
  doc.text(
    `${SCHOOL.motto}   ·   EIIN ${SCHOOL.eiin}   ·   EST. ${SCHOOL.established}   ·   ${SCHOOL.classes.toUpperCase()}`,
    headerTextX,
    36
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(226, 232, 240);
  doc.text(
    "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward No. 07)",
    headerTextX,
    42
  );
  doc.text(`${SCHOOL.phone}  ·  ${SCHOOL.email}`, headerTextX, 46.5);

  y = 57;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  setColor("text", COLORS.navy);
  doc.text("Student Admission Application", margin, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  setColor("text", COLORS.muted);
  doc.text(
    "Official application report generated from the school admission system.",
    margin,
    y + 5.5
  );
  y += 12;

  /* ------------------------------------------------------------------------
   * APPLICATION SUMMARY
   * ---------------------------------------------------------------------- */
  const status = statusPresentation(data.status);
  const summaryHeight = 25;

  setColor("fill", COLORS.white);
  setColor("draw", COLORS.border);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentWidth, summaryHeight, 2.5, 2.5, "FD");

  const summaryItems = [
    ["Application ID", clean(data._id)],
    ["Submitted", formatDateTime(data.createdAt)],
    ["Applying For", clean(data.classApplyingFor)],
    ["Session", clean(data.session || data.academicYear)],
  ] as const;
  const summaryColumnWidth = contentWidth / summaryItems.length;

  summaryItems.forEach(([label, value], index) => {
    const x = margin + index * summaryColumnWidth + 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    setColor("text", COLORS.faint);
    doc.text(label.toUpperCase(), x, y + 6);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(index === 0 ? 7.5 : 8.5);
    setColor("text", COLORS.ink);
    doc.text(
      doc.splitTextToSize(value, summaryColumnWidth - 7),
      x,
      y + 11.5
    );

    if (index > 0) {
      setColor("draw", COLORS.border);
      doc.line(
        margin + index * summaryColumnWidth,
        y + 4,
        margin + index * summaryColumnWidth,
        y + summaryHeight - 4
      );
    }
  });

  const badgeLabel = `STATUS: ${status.label}`;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  const badgeWidth = doc.getTextWidth(badgeLabel) + 8;
  setColor("fill", status.color);
  doc.roundedRect(
    pageWidth - margin - badgeWidth,
    y + summaryHeight + 4,
    badgeWidth,
    7,
    2,
    2,
    "F"
  );
  setColor("text", COLORS.white);
  doc.text(badgeLabel, pageWidth - margin - badgeWidth / 2, y + summaryHeight + 8.7, {
    align: "center",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  setColor("text", COLORS.muted);
  doc.text(`Last updated: ${formatDateTime(data.updatedAt)}`, margin, y + summaryHeight + 8.7);
  y += summaryHeight + 16;

  /* ------------------------------------------------------------------------
   * SECTION HELPERS
   * ---------------------------------------------------------------------- */
  const addSection = (number: string, title: string, subtitle: string) => {
    addPageIfNeeded(18);
    setColor("fill", COLORS.emeraldSoft);
    doc.roundedRect(margin, y, contentWidth, 12, 2, 2, "F");
    setColor("fill", COLORS.emerald);
    doc.circle(margin + 7, y + 6, 4.2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    setColor("text", COLORS.white);
    doc.text(number, margin + 7, y + 8.7, { align: "center" });

    doc.setFontSize(10.5);
    setColor("text", COLORS.emeraldDark);
    doc.text(title.toUpperCase(), margin + 14, y + 5.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    setColor("text", COLORS.muted);
    doc.text(subtitle, margin + 14, y + 9.7);
    y += 16;
  };

  const fieldHeight = (value: string, width: number) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.3);
    return 8 + doc.splitTextToSize(clean(value), width).length * 4.3;
  };

  const drawField = (
    label: string,
    value: string,
    x: number,
    fieldY: number,
    width: number
  ) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    setColor("text", COLORS.faint);
    doc.text(label.toUpperCase(), x, fieldY);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.3);
    setColor("text", COLORS.ink);
    doc.text(doc.splitTextToSize(clean(value), width), x, fieldY + 4.5);

    setColor("draw", COLORS.border);
    doc.setLineWidth(0.2);
    const lineY = fieldY + fieldHeight(value, width) - 2;
    doc.line(x, lineY, x + width, lineY);
  };

  const addTwoCol = (
    label1: string,
    value1: string,
    label2: string,
    value2: string
  ) => {
    const gap = 8;
    const columnWidth = (contentWidth - gap) / 2;
    const height = Math.max(
      fieldHeight(value1, columnWidth),
      fieldHeight(value2, columnWidth)
    );
    addPageIfNeeded(height + 3);
    drawField(label1, value1, margin, y, columnWidth);
    drawField(label2, value2, margin + columnWidth + gap, y, columnWidth);
    y += height + 3;
  };

  const addOneCol = (label: string, value: string) => {
    const height = fieldHeight(value, contentWidth);
    addPageIfNeeded(height + 3);
    drawField(label, value, margin, y, contentWidth);
    y += height + 3;
  };

  /* ------------------------------------------------------------------------
   * APPLICATION DETAILS
   * ---------------------------------------------------------------------- */
  addSection("1", "Student Information", "Personal details of the applicant");
  addTwoCol("Full Name", data.studentName, "Date of Birth", formatDate(data.birthDate));
  addTwoCol("Age", calculateAge(data.birthDate), "Blood Group", data.bloodGroup);
  if (data.gender || data.religion) {
    addTwoCol("Gender", clean(data.gender), "Religion", clean(data.religion));
  }
  if (data.nationality) {
    addOneCol("Nationality", data.nationality);
  }

  addTwoCol("Birth Certificate Number", clean(data.birthCertificateNumber), "Marital Status", clean(data.maritalStatus));
  addSection("2", "Parent / Guardian", "Family and guardian information");
  addTwoCol("Father's Name", data.fatherName, "Mother's Name", data.motherName);
  if (data.guardianName || data.guardianOccupation) {
    addTwoCol(
      "Guardian Name",
      clean(data.guardianName),
      "Guardian Occupation",
      clean(data.guardianOccupation)
    );
  }

  addTwoCol("Father Mobile / NID", `${clean(data.fatherPhone)} / ${clean(data.fatherNid)}`, "Mother Mobile / NID", `${clean(data.motherPhone)} / ${clean(data.motherNid)}`);
  addTwoCol("Guardian Type / Relation", `${clean(data.guardianType)} / ${clean(data.guardianRelation)}`, "Father Occupation", clean(data.fatherOccupation));
  addTwoCol("Guardian Yearly Income", data.guardianYearlyIncome!==undefined?`${data.guardianYearlyIncome} BDT`:"—", "Parent Land", data.parentLandAmount!==undefined?`${data.parentLandAmount} shotok`:"—");
  addSection("3", "Academic Information", "Class and previous education");
  addTwoCol(
    "Class Applying For",
    data.classApplyingFor,
    "Previous Class",
    data.previousClass
  );
  if (data.previousSchool || data.group) {
    addTwoCol(
      "Previous School",
      clean(data.previousSchool),
      "Group",
      clean(data.group)
    );
  }
  if (data.shift || data.section || data.roll) {
    addTwoCol(
      "Shift / Section",
      [data.shift, data.section].filter(Boolean).join(" / ") || "—",
      "Roll",
      clean(data.roll)
    );
  }

  addTwoCol("Department / Medium / Level", [data.department,data.medium,data.level].filter(Boolean).join(" / ")||"—", "Category / Quota", `${clean(data.studentCategory)} / ${clean(data.quota)}`);
  addTwoCol("Tracking ID", clean(data.trackingId), "Payment", `${clean(data.paymentStatus)} · ${data.applicationFee ?? 150} BDT`);
  addSection("4", "Contact & Address", "How the school can contact the family");
  addTwoCol("Phone", data.phone, "Email", data.email);
  if (data.guardianPhone || data.guardianEmail) {
    addTwoCol(
      "Guardian Phone",
      clean(data.guardianPhone),
      "Guardian Email",
      clean(data.guardianEmail)
    );
  }
  addOneCol("Present Address", [data.presentAddress||data.currentAddress,data.presentPostOffice,data.presentUpazila,data.presentDistrict,data.presentDivision].filter(Boolean).join(", "));
  addOneCol("Permanent Address", [data.permanentAddressDetail||data.permanentAddress,data.permanentPostOffice,data.permanentUpazila,data.permanentDistrict,data.permanentDivision].filter(Boolean).join(", "));
  if (data.notes) {
    addOneCol("Additional Notes", data.notes);
  }

  /* ------------------------------------------------------------------------
   * DOCUMENT CHECKLIST
   * ---------------------------------------------------------------------- */
  const documentDefinitions = [
    {
      label: "Birth Certificate",
      description: "Student birth certificate copy",
      url: data.birthCertificateImage,
    },
    {
      label: "Previous School Certificate",
      description: "Certificate or testimonial from the previous school",
      url: data.previousSchoolCertificateImage,
    },
    {
      label: "Passport Size Photo",
      description: "Recent passport-size photograph",
      url: data.passportPhotosImage,
    },
    {
      label: "Parent's NID Copy",
      description: "National identity card copy of a parent or guardian",
      url: data.parentNidImage,
    },
  ];

  const loadedDocuments: DocumentItem[] = await Promise.all(
    documentDefinitions.map(async (item) => ({
      ...item,
      base64: item.url ? await urlToBase64(item.url) : null,
    }))
  );

  addSection("5", "Document Checklist", "Uploaded documents included with this application");

  loadedDocuments.forEach((item) => {
    addPageIfNeeded(13);
    const supplied = Boolean(item.url);
    const included = Boolean(item.base64);

    setColor("fill", COLORS.white);
    setColor("draw", COLORS.border);
    doc.roundedRect(margin, y, contentWidth, 11, 2, 2, "FD");

    setColor("fill", included ? COLORS.emerald : supplied ? COLORS.amber : COLORS.faint);
    doc.circle(margin + 6, y + 5.5, 3.4, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    setColor("text", COLORS.white);
    doc.text(included ? "OK" : supplied ? "!" : "-", margin + 6, y + 7.8, {
      align: "center",
    });

    doc.setFontSize(9);
    setColor("text", COLORS.ink);
    doc.text(item.label, margin + 13, y + 5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    setColor("text", COLORS.muted);
    doc.text(item.description, margin + 13, y + 9);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    setColor("text", included ? COLORS.emeraldDark : supplied ? COLORS.amber : COLORS.faint);
    doc.text(
      included ? "INCLUDED" : supplied ? "COULD NOT LOAD" : "NOT SUPPLIED",
      pageWidth - margin - 4,
      y + 7,
      { align: "right" }
    );
    y += 13.5;
  });

  /* ------------------------------------------------------------------------
   * DECLARATION AND SIGNATURES
   * ---------------------------------------------------------------------- */
  addSection("6", "Declaration & Office Use", "Guardian declaration and school verification");

  addPageIfNeeded(25);
  setColor("fill", COLORS.goldSoft);
  setColor("draw", COLORS.gold);
  doc.roundedRect(margin, y, contentWidth, 21, 2.5, 2.5, "FD");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  setColor("text", COLORS.ink);
  doc.text(
    doc.splitTextToSize(
      "I declare that the information provided in this admission application is true and complete to the best of my knowledge. I understand that admission is subject to verification of the submitted information and documents by Netrokona Collectorate School.",
      contentWidth - 8
    ),
    margin + 4,
    y + 6
  );
  y += 27;

  addPageIfNeeded(28);
  const signatureWidth = (contentWidth - 12) / 3;
  const signatures = [
    "Guardian Signature",
    "Checked By",
    "Principal / Authorized Officer",
  ];

  signatures.forEach((label, index) => {
    const x = margin + index * (signatureWidth + 6);
    setColor("draw", COLORS.muted);
    doc.setLineWidth(0.3);
    doc.line(x, y + 13, x + signatureWidth, y + 13);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    setColor("text", COLORS.muted);
    doc.text(label, x + signatureWidth / 2, y + 18, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.text("Date: ________________", x + signatureWidth / 2, y + 23, {
      align: "center",
    });
  });
  y += 29;

  addPageIfNeeded(18);
  setColor("fill", COLORS.navy);
  doc.roundedRect(margin, y, contentWidth, 15, 2.5, 2.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  setColor("text", COLORS.white);
  doc.text(SCHOOL.name, margin + 5, y + 6);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(226, 232, 240);
  doc.text(
    `${SCHOOL.address}  ·  ${SCHOOL.phone}`,
    margin + 5,
    y + 11,
    { maxWidth: contentWidth - 10 }
  );
  y += 20;

  /* ------------------------------------------------------------------------
   * UPLOADED DOCUMENT PAGES
   * ---------------------------------------------------------------------- */
  const documentsToRender = loadedDocuments.filter(
    (item) => item.url && item.base64
  );

  for (const [index, item] of documentsToRender.entries()) {
    doc.addPage("a4", "portrait");
    setColor("fill", COLORS.white);
    doc.rect(0, 0, pageWidth, pageHeight, "F");
    setColor("fill", COLORS.navyDeep);
    doc.rect(0, 0, pageWidth, 4, "F");
    setColor("fill", COLORS.gold);
    doc.rect(0, 4, pageWidth, 1.2, "F");

    const documentMargin = DOCUMENT_PAGE_MARGIN_MM;
    const headingY = documentMargin + 5;
    const imageX = documentMargin;
    const imageY = documentMargin + DOCUMENT_HEADER_HEIGHT_MM;
    const availableWidth = pageWidth - documentMargin * 2;
    const availableHeight = pageHeight - imageY - DOCUMENT_FOOTER_RESERVE_MM;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    setColor("text", COLORS.emeraldDark);
    doc.text(
      `${SCHOOL.name.toUpperCase()}  ·  EIIN ${SCHOOL.eiin}`,
      imageX,
      headingY
    );

    doc.setFontSize(13);
    setColor("text", COLORS.navy);
    doc.text(`Uploaded Document ${index + 1}: ${item.label}`, imageX, headingY + 7);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    setColor("text", COLORS.muted);
    doc.text(
      `Student: ${clean(data.studentName)}   ·   Class: ${clean(data.classApplyingFor)}   ·   Application ID: ${clean(data._id)}`,
      imageX,
      headingY + 13
    );

    setColor("draw", COLORS.border);
    doc.roundedRect(
      imageX,
      imageY - 2,
      availableWidth,
      availableHeight + 4,
      2,
      2,
      "D"
    );

    try {
      const dimensions = await getImageDimensions(item.base64 as string);
      const { widthMm, heightMm } = computeDrawSizeMm(
        dimensions.width,
        dimensions.height,
        availableWidth - 4,
        availableHeight
      );
      const drawX = imageX + (availableWidth - widthMm) / 2;
      const drawY = imageY + (availableHeight - heightMm) / 2;
      const optimized = await optimizeImageForPDF(
        item.base64 as string,
        widthMm,
        heightMm
      );

      doc.addImage(
        optimized.data,
        optimized.format,
        drawX,
        drawY,
        widthMm,
        heightMm,
        undefined,
        "NONE"
      );
    } catch (error) {
      doc.setFontSize(12);
      setColor("text", COLORS.faint);
      doc.text(
        "Image could not be rendered.",
        pageWidth / 2,
        imageY + availableHeight / 2,
        { align: "center" }
      );
    }
  }

  /* ------------------------------------------------------------------------
   * FOOTERS
   * ---------------------------------------------------------------------- */
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    setColor("draw", COLORS.border);
    doc.setLineWidth(0.25);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    setColor("text", COLORS.muted);
    doc.text(
      `© ${new Date().getFullYear()} ${SCHOOL.name}  ·  EIIN ${SCHOOL.eiin}`,
      margin,
      pageHeight - 7
    );
    doc.text(`Page ${page} of ${pageCount}`, pageWidth - margin, pageHeight - 7, {
      align: "right",
    });
  }

  const safeName = safeFilePart(data.studentName || "student", "student");
  const safeId = safeFilePart((data._id || "application").slice(-6), "application");
  doc.save(`NCS-Admission-${safeName}-${safeId}.pdf`);
}
