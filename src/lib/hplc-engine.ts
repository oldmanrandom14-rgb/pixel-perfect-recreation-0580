import { z } from 'zod';

export const ENGINE_VERSION = 'hplc-linear-unit-1.0.0';
export const PARSER_VERSION = 'hplc-mapped-1.0.0';
export const calibrationParameters = z.object({
  unit: z.enum(['mg/mL', 'µg/mL']),
  minimumR2: z.number().min(0).max(1).nullable(),
  maximumErrorPercent: z.number().positive().nullable(),
});
export const assayParameters = z.object({
  lowerPercent: z.number().nonnegative().nullable(),
  upperPercent: z.number().positive().nullable(),
}).refine(p => (p.lowerPercent === null && p.upperPercent === null) || (p.lowerPercent !== null && p.upperPercent !== null && p.lowerPercent < p.upperPercent), 'Supply both specification limits with lower < upper, or neither.');
export type CalibrationParameters = z.infer<typeof calibrationParameters>;
export type AssayParameters = z.infer<typeof assayParameters>;
export type AnalyticalRow = Record<string, string | number>;
export const fields = {
  hplc_calibration: ['nominal_concentration', 'peak_area'],
  hplc_sample: ['sample_id', 'peak_area', 'dilution_factor', 'preparation_volume_ml', 'units_prepared'],
} as const;
export type HplcKind = keyof typeof fields;
export function mapRows(headers: string[], cells: string[][], mapping: Record<string, string>, kind: HplcKind) {
  const messages: string[] = [];
  const rows: AnalyticalRow[] = [];
  for (const field of fields[kind]) if (!headers.includes(mapping[field] ?? '')) messages.push(`Missing mapping: ${field}.`);
  if (new Set(Object.values(mapping).filter(Boolean)).size !== Object.values(mapping).filter(Boolean).length) messages.push('A source column cannot map to multiple fields.');
  const seen = new Set<string>();
  cells.forEach((cellsRow, index) => {
    const key = JSON.stringify(cellsRow);
    if (seen.has(key)) messages.push(`Row ${index + 2}: duplicate row.`);
    seen.add(key);
    const row: AnalyticalRow = {};
    for (const field of fields[kind]) {
      const value = (cellsRow[headers.indexOf(mapping[field] ?? '')] ?? '').trim();
      if (field === 'sample_id') { row[field] = value; if (!value) messages.push(`Row ${index + 2}: missing sample_id.`); }
      else {
        const number = value === '' ? NaN : Number(value);
        if (!Number.isFinite(number) || number <= 0) messages.push(`Row ${index + 2}: ${field} must be a positive finite number.`);
        if (field === 'units_prepared' && !Number.isInteger(number)) messages.push(`Row ${index + 2}: units_prepared must be a whole number.`);
        row[field] = Number.isFinite(number) ? number : '';
      }
    }
    rows.push(row);
  });
  if (!rows.length) messages.push('No analytical rows found.');
  return { rows, messages, status: messages.length ? 'invalid' as const : 'valid' as const };
}
function positive(row: AnalyticalRow, key: string) {
  const value = row[key];
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new Error(`Invalid ${key}.`);
  return value;
}
export function calculateCalibration(rows: AnalyticalRow[], parameters: CalibrationParameters) {
  const p = calibrationParameters.parse(parameters);
  if (rows.length < 3) throw new Error('At least three standards are required for this engine.');
  const xs = rows.map(r => positive(r, 'nominal_concentration'));
  const ys = rows.map(r => positive(r, 'peak_area'));
  if (new Set(xs).size < 3) throw new Error('At least three distinct concentration levels are required.');
  const mx = xs.reduce((a,b)=>a+b,0)/xs.length, my = ys.reduce((a,b)=>a+b,0)/ys.length;
  let sxx=0, syy=0, sxy=0;
  xs.forEach((x,i)=>{const y=ys[i]; if(y===undefined)return; sxx+=(x-mx)**2;syy+=(y-my)**2;sxy+=(x-mx)*(y-my);});
  const slope=sxy/sxx, intercept=my-slope*mx;
  if (!Number.isFinite(slope) || slope<=0 || syy===0) throw new Error('Calibration requires a finite positive slope and variable response.');
  const r=sxy/Math.sqrt(sxx*syy), rSquared=r*r;
  const standards=xs.map((x,i)=>{const area=ys[i] ?? 0;const predicted=slope*x+intercept;const backCalculated=(area-intercept)/slope;return {concentration:x,area,predicted,residual:area-predicted,backCalculated,errorPercent:(backCalculated-x)/x*100};});
  const failed=(p.minimumR2!==null&&rSquared<p.minimumR2)||(p.maximumErrorPercent!==null&&standards.some(s=>Math.abs(s.errorPercent)>Number(p.maximumErrorPercent)));
  return {slope,intercept,r,rSquared,range:[Math.min(...xs),Math.max(...xs)],standards,parameters:p,equation:'peak_area = slope × concentration + intercept',status:failed?'failed':p.minimumR2===null&&p.maximumErrorPercent===null?'not_assessed':'passed'};
}
export type CalibrationResult = ReturnType<typeof calculateCalibration>;
export function calculateAssay(rows: AnalyticalRow[], calibration: CalibrationResult, labelClaimMg: number, parameters: AssayParameters) {
  const p=assayParameters.parse(parameters);
  if(calibration.status==='failed')throw new Error('Failed calibration cannot be used for assay.');
  if(!Number.isFinite(labelClaimMg)||labelClaimMg<=0)throw new Error('Positive formulation label claim is required.');
  if(!Number.isFinite(calibration.slope)||calibration.slope<=0)throw new Error('Invalid calibration slope.');
  if (!rows.length) throw new Error('No sample rows.');
  const samples=rows.map(row=>{
    const area=positive(row,'peak_area'), dilution=positive(row,'dilution_factor'), volume=positive(row,'preparation_volume_ml'), units=positive(row,'units_prepared');
    if(!Number.isInteger(units))throw new Error('Units prepared must be a whole number.');
    if(typeof row['sample_id']!=='string'||!row['sample_id'].trim())throw new Error('Missing sample identifier.');
    const concentration=(area-calibration.intercept)/calibration.slope;
    const preparedConcentration=concentration*dilution;
    const amountFoundMg=preparedConcentration*volume*(calibration.parameters.unit==='µg/mL'?0.001:1);
    const mgPerUnit=amountFoundMg/units, assayPercent=mgPerUnit/labelClaimMg*100;
    if (![concentration,preparedConcentration,amountFoundMg,mgPerUnit,assayPercent].every(Number.isFinite)) throw new Error('Non-finite calculated result.');
    const flags:string[]=[];
    if(concentration<(calibration.range[0]??0)||concentration>(calibration.range[1]??0))flags.push('Outside calibration range');
    if(concentration<=0)flags.push('Non-positive calculated concentration');
    if(calibration.status==='not_assessed')flags.push('Calibration acceptance not assessed');
    const oos=p.lowerPercent===null||p.upperPercent===null?null:assayPercent<p.lowerPercent||assayPercent>p.upperPercent;
    if(oos)flags.push('Out of specification');
    if(oos===null)flags.push('Assay specification not supplied');
    return {sampleId:row['sample_id'],input:row,concentration,preparedConcentration,amountFoundMg,mgPerUnit,assayPercent,oos,flags};
  });
  return {samples,labelClaimMg,parameters:p,equation:'mg/unit = ((peak_area − intercept)/slope) × dilution_factor × preparation_volume_ml × unit_to_mg / units_prepared; assay% = mg/unit / label_claim_mg × 100',potencyCorrection:'None applied; mapped standard concentrations must already represent the method-defined effective concentrations.'};
}