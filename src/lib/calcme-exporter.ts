import JSZip from "jszip";
import fs from "fs/promises";
import path from "path";

export const CALCME_ALLOWED_UNITS = new Set([
  "un",
  "m",
  "m²",
  "m³",
  "kg",
  "l",
  "h",
  "peça",
  "folha",
  "serviço",
]);

export interface CalcmeRowInput {
  material: string;
  quantidade: number;
  unidade: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Gera planilha .xlsx 100% compatível com a importação do CALCME (Padrão DLUXO),
 * clonando `templates/modelo-importacao-materiais.xlsx` sem depender de Python externo.
 */
export async function generateCalcmeXlsxBuffer(
  items: CalcmeRowInput[],
  customTemplatePath?: string
): Promise<Buffer> {
  const templatePath =
    customTemplatePath ??
    path.join(process.cwd(), "templates", "modelo-importacao-materiais.xlsx");

  const templateBytes = await fs.readFile(templatePath);
  const zip = await JSZip.loadAsync(templateBytes);

  const cleanRows: Array<{ mat: string; qtd: number; un: string }> = items.map(
    (item, idx) => {
      const mat = String(item.material).trim();
      const qtd = Number(item.quantidade);
      const un = String(item.unidade).trim().toLowerCase();

      if (!CALCME_ALLOWED_UNITS.has(un)) {
        throw new Error(
          `Item ${idx + 1} ('${mat}'): unidade '${un}' inválida para o CALCME.`
        );
      }
      if (!Number.isFinite(qtd) || qtd <= 0) {
        throw new Error(
          `Item ${idx + 1} ('${mat}'): quantidade inválida (${item.quantidade}).`
        );
      }
      return { mat, qtd, un };
    }
  );

  const strings: string[] = ["Material / Descrição", "Quantidade", "Unidade"];
  const strIdx = new Map<string, number>([
    ["Material / Descrição", 0],
    ["Quantidade", 1],
    ["Unidade", 2],
  ]);

  const getSi = (text: string): number => {
    const existing = strIdx.get(text);
    if (existing !== undefined) return existing;
    const next = strings.length;
    strings.push(text);
    strIdx.set(text, next);
    return next;
  };

  const xmlRows: string[] = [
    '<row r="1" spans="1:3" x14ac:dyDescent="0.25">' +
      '<c r="A1" s="1" t="s"><v>0</v></c>' +
      '<c r="B1" s="1" t="s"><v>1</v></c>' +
      '<c r="C1" s="1" t="s"><v>2</v></c>' +
      "</row>",
  ];

  cleanRows.forEach((row, idx) => {
    const rNum = idx + 2;
    const siMat = getSi(row.mat);
    const siUn = getSi(row.un);
    const qtdStr = Number.isInteger(row.qtd)
      ? String(row.qtd)
      : row.qtd.toFixed(2).replace(/\.?0+$/, "");

    xmlRows.push(
      `<row r="${rNum}" spans="1:3" x14ac:dyDescent="0.25">` +
        `<c r="A${rNum}" t="s"><v>${siMat}</v></c>` +
        `<c r="B${rNum}"><v>${qtdStr}</v></c>` +
        `<c r="C${rNum}" t="s"><v>${siUn}</v></c>` +
        `</row>`
    );
  });

  const lastRow = Math.max(1, cleanRows.length + 1);
  const sheet1Xml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
    'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" ' +
    'mc:Ignorable="x14ac xr xr2 xr3" ' +
    'xmlns:x14ac="http://schemas.microsoft.com/office/spreadsheetml/2009/9/ac" ' +
    'xmlns:xr="http://schemas.microsoft.com/office/spreadsheetml/2014/revision" ' +
    'xmlns:xr2="http://schemas.microsoft.com/office/spreadsheetml/2015/revision2" ' +
    'xmlns:xr3="http://schemas.microsoft.com/office/spreadsheetml/2016/revision3" ' +
    'xr:uid="{00000000-0001-0000-0000-000000000000}">' +
    `<dimension ref="A1:C${lastRow}"/>` +
    '<sheetViews><sheetView tabSelected="1" workbookViewId="0"/></sheetViews>' +
    '<sheetFormatPr defaultRowHeight="15" x14ac:dyDescent="0.25"/>' +
    "<cols>" +
    '<col min="1" max="1" width="56" customWidth="1"/>' +
    '<col min="2" max="2" width="16" customWidth="1"/>' +
    '<col min="3" max="3" width="16" customWidth="1"/>' +
    "</cols>" +
    `<sheetData>${xmlRows.join("")}</sheetData>` +
    '<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>' +
    "</worksheet>";

  const siNodes = strings.map((s) => `<si><t>${escapeXml(s)}</t></si>`).join("");
  const sharedStringsXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
    `count="${strings.length}" uniqueCount="${strings.length}">` +
    `${siNodes}</sst>`;

  zip.file("xl/worksheets/sheet1.xml", sheet1Xml);
  zip.file("xl/sharedStrings.xml", sharedStringsXml);

  return await zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
  });
}
