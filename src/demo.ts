// Lógica pura dos 3 simuladores interativos do portfólio (coberta por tests.mjs)

export type OrderStatus = "DISPONIVEL" | "PENDENTE" | "REVISAO";

export interface EvaluatedOrderItem {
  sku: string;
  namePt: string;
  nameEn: string;
  requested: number;
  available: number | null;
  missing: number | null;
  status: OrderStatus;
}

export interface EvaluatedOrder {
  code: string;
  status: OrderStatus;
  items: EvaluatedOrderItem[];
}

const CATALOG: Record<string, { pt: string; en: string; baseStock: number }> = {
  "CX-01": { pt: "Caixa de papelão", en: "Cardboard box", baseStock: 12 },
  "ET-02": { pt: "Rolo de etiquetas", en: "Label roll", baseStock: 3 },
  "FT-03": { pt: "Fita adesiva", en: "Packing tape", baseStock: 0 },
};

export const DEMO_ORDERS: Record<
  string,
  { labelPt: string; labelEn: string; lines: { sku: string; qty: number }[] }
> = {
  "PED-1002": {
    labelPt: "PED-1002 (falta de etiqueta)",
    labelEn: "PED-1002 (label shortage)",
    lines: [
      { sku: "CX-01", qty: 10 },
      { sku: "ET-02", qty: 5 },
    ],
  },
  "PED-1004": {
    labelPt: "PED-1004 (soma SKU repetido: 8 + 6)",
    labelEn: "PED-1004 (sums duplicate SKU: 8 + 6)",
    lines: [
      { sku: "CX-01", qty: 8 },
      { sku: "CX-01", qty: 6 },
    ],
  },
  "PED-1003": {
    labelPt: "PED-1003 (SKU XX-99 desconhecido)",
    labelEn: "PED-1003 (unknown SKU XX-99)",
    lines: [{ sku: "XX-99", qty: 1 }],
  },
  "PED-1005": {
    labelPt: "PED-1005 (FT-03 com saldo zero)",
    labelEn: "PED-1005 (FT-03 with zero stock)",
    lines: [{ sku: "FT-03", qty: 1 }],
  },
};

export function evaluateOrder(
  orderCode: string,
  et02Stock: number,
): EvaluatedOrder {
  const order = DEMO_ORDERS[orderCode];
  if (!order) throw new Error("Unknown order");

  // Agrupa linhas repetidas do mesmo SKU antes de comparar com o estoque
  const grouped = new Map<string, number>();
  for (const line of order.lines) {
    if (!Number.isSafeInteger(line.qty) || line.qty < 1) {
      throw new Error("Invalid quantity");
    }
    grouped.set(line.sku, (grouped.get(line.sku) ?? 0) + line.qty);
  }

  const items: EvaluatedOrderItem[] = [];
  for (const [sku, requested] of grouped.entries()) {
    const prod = CATALOG[sku];
    if (!prod) {
      items.push({
        sku,
        namePt: "Não cadastrado no ERP",
        nameEn: "Not registered in ERP",
        requested,
        available: null,
        missing: null,
        status: "REVISAO",
      });
      continue;
    }
    const available = sku === "ET-02" ? et02Stock : prod.baseStock;
    if (!Number.isSafeInteger(available) || available < 0) {
      throw new Error("Invalid stock");
    }
    const missing = Math.max(0, requested - available);
    items.push({
      sku,
      namePt: prod.pt,
      nameEn: prod.en,
      requested,
      available,
      missing,
      status: missing === 0 ? "DISPONIVEL" : "PENDENTE",
    });
  }

  // Prioridade: REVISAO > PENDENTE > DISPONIVEL
  const status: OrderStatus = items.some((i) => i.status === "REVISAO")
    ? "REVISAO"
    : items.some((i) => i.status === "PENDENTE")
      ? "PENDENTE"
      : "DISPONIVEL";

  return { code: orderCode, status, items };
}

// --- Simulador 2: Conferência de Solo (Triagem Pilha A/B + Decisão do Químico + RPA) ---

export type SoilScenario = "inversion" | "ph_smp" | "pending" | "clean";

export interface SoilSampleEval {
  id: string;
  depth: string;
  ph: string;
  smp: string;
  mo: string;
  p: string;
  pile: "A" | "B";
  group: string | null;
  reasonPt: string;
  reasonEn: string;
  canRelease: boolean;
}

export function evaluateSoilRoutine(scenario: SoilScenario): SoilSampleEval[] {
  const baseTop: SoilSampleEval = {
    id: "104101/26",
    depth: "0-20 cm",
    ph: "5,6",
    smp: "5,9",
    mo: "2,6",
    p: "11,4",
    pile: "A",
    group: null,
    reasonPt: "Sem alerta nas regras do talhão",
    reasonEn: "No alerts across field rules",
    canRelease: true,
  };

  let target: SoilSampleEval;
  if (scenario === "inversion") {
    target = {
      id: "104102/26",
      depth: "20-40 cm",
      ph: "5,4",
      smp: "5,8",
      mo: "4,9",
      p: "7,2",
      pile: "B",
      group: "MO",
      reasonPt: "MO em 20-40 cm (4,9%) maior que em 0-20 cm (2,6%)",
      reasonEn: "OM at 20-40 cm (4.9%) higher than 0-20 cm (2.6%)",
      canRelease: true,
    };
  } else if (scenario === "ph_smp") {
    target = {
      id: "104102/26",
      depth: "20-40 cm",
      ph: "6,5",
      smp: "4,9",
      mo: "1,8",
      p: "6,8",
      pile: "B",
      group: "pH/SMP",
      reasonPt: "Relação pH (6,5) × índice SMP (4,9) atípica",
      reasonEn: "Atypical pH (6.5) vs. SMP index (4.9) ratio",
      canRelease: true,
    };
  } else if (scenario === "pending") {
    target = {
      id: "104102/26",
      depth: "20-40 cm",
      ph: "5,5",
      smp: "5,8",
      mo: "1,9",
      p: "—",
      pile: "B",
      group: null,
      reasonPt: "Fósforo (P) vazio na planilha (resultado pendente ≠ zero)",
      reasonEn: "Phosphorus (P) blank in sheet (pending result ≠ zero)",
      canRelease: false,
    };
  } else {
    target = {
      id: "104102/26",
      depth: "20-40 cm",
      ph: "5,4",
      smp: "5,8",
      mo: "1,8",
      p: "7,1",
      pile: "A",
      group: null,
      reasonPt: "Coerente com a camada 0-20 cm do mesmo ponto",
      reasonEn: "Consistent with 0-20 cm layer at same point",
      canRelease: true,
    };
  }

  return [baseTop, target];
}

// --- Simulador 3: Padronizador Offline de Planilhas ---

export interface ParsedSheetRow {
  line: number;
  code: string;
  desc: string;
  qty: string | number;
  isoDate: string;
  valid: boolean;
  errorPt: string;
  errorEn: string;
}

// A demonstração recebe um registro por linha, inclusive com separadores entre aspas.
function readFields(line: string, separator: string) {
  const fields: string[] = [];
  let value = "",
    quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        value += '"';
        i++;
      } else quoted = !quoted;
    } else if (char === separator && !quoted) {
      fields.push(value.trim());
      value = "";
    } else value += char;
  }
  fields.push(value.trim());
  return { fields, quoted };
}

function csvCell(value: string) {
  return /[;"]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
}

export function parseAndValidateSheet(raw: string): {
  delimiter: string;
  rows: ParsedSheetRow[];
  csvPreview: string;
} {
  const lines = raw
    .split(/\r?\n/)
    .map((line, index) => ({ line, number: index + 1 }))
    .filter(({ line }) => line.trim().length > 0);
  if (lines.length < 2) {
    return { delimiter: ";", rows: [], csvPreview: "" };
  }

  const headerLine = lines[0].line;
  const delimiter = headerLine.includes("\t")
    ? "\t"
    : headerLine.split(";").length >= headerLine.split(",").length
      ? ";"
      : ",";

  const norm = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "");

  const headers = readFields(headerLine, delimiter).fields.map(norm);
  const findCol = (aliases: string[]) =>
    headers.findIndex((h) => aliases.includes(h));

  const idxCode = findCol(["sku", "cod", "codigo", "codproduto", "referencia"]);
  const idxDesc = findCol(["descricao", "produto", "item", "material", "nome"]);
  const idxQty = findCol(["qtd", "qtde", "quantidade", "unidades"]);
  const idxDate = findCol(["data", "validade", "vencimento"]);

  const rows: ParsedSheetRow[] = [];
  const validCsvLines = ["SEQ;CODIGO;DESCRICAO;QUANTIDADE;DATA_REFERENCIA"];
  let seq = 1;

  for (let i = 1; i < lines.length; i++) {
    const { fields: cols, quoted } = readFields(lines[i].line, delimiter);
    const rawCode = idxCode >= 0 ? (cols[idxCode] ?? "") : "";
    const rawDesc = idxDesc >= 0 ? (cols[idxDesc] ?? "") : "";
    const rawQty = idxQty >= 0 ? (cols[idxQty] ?? "") : "";
    const rawDate = idxDate >= 0 ? (cols[idxDate] ?? "") : "";

    const code = rawCode.toUpperCase().replace(/\s+/g, "-");
    const desc = rawDesc.replace(/\s+/g, " ");
    const errsPt: string[] = [];
    const errsEn: string[] = [];

    if (quoted || cols.length !== headers.length) {
      errsPt.push("Confira as aspas e o número de colunas");
      errsEn.push("Check quotes and column count");
    }
    if (!code) {
      errsPt.push("Código vazio");
      errsEn.push("Blank code");
    }
    if (!desc) {
      errsPt.push("Descrição vazia");
      errsEn.push("Blank description");
    }

    let qtyVal: string | number = rawQty;
    if (!/^\d+$/.test(rawQty) || Number(rawQty) < 1) {
      errsPt.push("Qtd deve ser inteiro ≥ 1");
      errsEn.push("Qty must be integer ≥ 1");
    } else {
      qtyVal = Number(rawQty);
    }

    let isoDate = rawDate;
    if (rawDate) {
      const br = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(rawDate);
      const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawDate);
      let y = 0,
        m = 0,
        d = 0;
      if (br) {
        d = +br[1];
        m = +br[2];
        y = +br[3];
      } else if (iso) {
        y = +iso[1];
        m = +iso[2];
        d = +iso[3];
      }
      const dt = new Date(Date.UTC(y, m - 1, d));
      if (
        !y ||
        dt.getUTCFullYear() !== y ||
        dt.getUTCMonth() + 1 !== m ||
        dt.getUTCDate() !== d
      ) {
        errsPt.push("Data inválida");
        errsEn.push("Invalid date");
      } else {
        isoDate = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      }
    }

    const valid = errsPt.length === 0;
    if (valid) {
      validCsvLines.push(
        [seq++, csvCell(code), csvCell(desc), qtyVal, isoDate].join(";"),
      );
    }

    rows.push({
      line: lines[i].number,
      code: code || "—",
      desc: desc || "—",
      qty: qtyVal || "—",
      isoDate: isoDate || "—",
      valid,
      errorPt: valid ? "Pronta para importar" : errsPt.join("; "),
      errorEn: valid ? "Ready to import" : errsEn.join("; "),
    });
  }

  return {
    delimiter,
    rows,
    csvPreview: validCsvLines.join("\n"),
  };
}
