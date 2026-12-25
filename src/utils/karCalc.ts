/**
 * कर आकारणी — single source of truth for खाली जागा (open land) and बांधकाम (construction)
 * tax maths. Used by the नोंदणी form, its tables, and every नमुना ८ print/report, so the
 * numbers always agree. Keep in sync with admin_psm_backend/app/common/kar_calc.py.
 *
 *   चौ.मी.            = चौ.फूट ÷ 10.764            (2 दशांश — कापून, round नाही: 461 → 42.82)
 *   बांधकाम भांडवली   = चौ.मी. × वार्षिक मूल्य दर × घसारा × भारांक      (2 दशांश)
 *   खाली जागा भांडवली = चौ.मी. × वार्षिक मूल्य दर                       (2 दशांश)
 *   कर आकारणी         = भांडवली × आकारणी दर ÷ 1000                     (पूर्ण रुपये)
 *
 *   Example (client): 600 ÷ 10.764 = 55.74 × 22361 × 0.80 × 1 = 997121.71 × 1.20 ÷ 1000 = 1197
 *                     461 ÷ 10.764 = 42.82 × 4352 = 186352.64 × 1.50 ÷ 1000 = 280
 *
 * घसारा is the share of value that REMAINS for the building's age (15 वर्षे → 0.80). The
 * घसारा दर master stores it as a percentage (80) or a fraction (0.80); both mean 0.80.
 */

export const SQFT_PER_SQM = 10.764;
/** Basis the आकारणी दर is quoted on: "प्रति रु. 1000 च्या भांडवली मूल्यावर". */
export const KAR_BASIS = 1000;

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/** Cut to 2 decimals (no rounding up): 42.8279 → 42.82. Tiny epsilon guards float noise. */
export const trunc2 = (n: number): number => Math.floor(n * 100 + 1e-7) / 100;
export const round2 = (n: number): number => Math.round(n * 100) / 100;

/** एकूण चौ.फूट: the total the user entered wins; पू.प. × उ.द. only when the total is blank. */
export const ekunSqft = (total: unknown, purvPaschim: unknown, uttarDakshin: unknown): number => {
  const t = num(total);
  return t > 0 ? t : num(purvPaschim) * num(uttarDakshin);
};

/** चौ.फूट → चौ.मी. (truncated to 2 decimals) */
export const sqftToSqm = (sqft: unknown): number => {
  const f = num(sqft);
  return f > 0 ? trunc2(f / SQFT_PER_SQM) : 0;
};

/** घसारा factor: 80 → 0.80, 0.80 → 0.80, blank/0 → 1 (no depreciation data = full value). */
export const ghasaraFactor = (ghasara: unknown): number => {
  const g = num(ghasara);
  if (g <= 0) return 1;
  return g > 1 ? g / 100 : g;
};

/** बांधकाम भांडवली मूल्य = चौ.मी. × वार्षिक मूल्य दर × घसारा × भारांक */
export const bandkamBhandvali = (sqft: unknown, varshikDar: unknown, ghasara: unknown, bharank: unknown): number =>
  round2(sqftToSqm(sqft) * num(varshikDar) * ghasaraFactor(ghasara) * num(bharank));

/** खाली जागा भांडवली मूल्य = चौ.मी. × वार्षिक मूल्य दर */
export const landBhandvali = (sqft: unknown, varshikDar: unknown): number =>
  round2(sqftToSqm(sqft) * num(varshikDar));

/** कर आकारणी = भांडवली × आकारणी दर ÷ 1000 (पूर्ण रुपये) */
export const karFromBhandvali = (bhandvali: unknown, aakaraniDar: unknown): number =>
  Math.round((num(bhandvali) * num(aakaraniDar)) / KAR_BASIS);

export const bandkamKar = (sqft: unknown, varshikDar: unknown, ghasara: unknown, bharank: unknown, aakaraniDar: unknown): number =>
  karFromBhandvali(bandkamBhandvali(sqft, varshikDar, ghasara, bharank), aakaraniDar);

export const landKar = (sqft: unknown, varshikDar: unknown, aakaraniDar: unknown): number =>
  karFromBhandvali(landBhandvali(sqft, varshikDar), aakaraniDar);
