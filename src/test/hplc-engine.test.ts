import { describe,it,expect } from 'vitest';
import { calculateCalibration,calculateAssay,mapRows,assayParameters } from '@/lib/hplc-engine';
const standards=[1,2,3,4,5].map(x=>({nominal_concentration:x,peak_area:100*x+10}));
const parameters={unit:'mg/mL' as const,minimumR2:null,maximumErrorPercent:null};
const sample={sample_id:'S1',peak_area:310,dilution_factor:2,preparation_volume_ml:100,units_prepared:2};
describe('HPLC numerical verification',()=>{
  it('recovers independently known linear slope, intercept, correlation and residuals',()=>{const c=calculateCalibration(standards,parameters);expect(c.slope).toBe(100);expect(c.intercept).toBe(10);expect(c.r).toBe(1);expect(c.rSquared).toBe(1);expect(c.standards.map(s=>s.residual)).toEqual([0,0,0,0,0]);expect(c.standards[2]?.backCalculated).toBe(3);});
  it('calculates the confirmed drug amount per unit basis',()=>{const result=calculateAssay([sample],calculateCalibration(standards,parameters),300,{lowerPercent:95,upperPercent:105});expect(result.samples[0]?.concentration).toBe(3);expect(result.samples[0]?.preparedConcentration).toBe(6);expect(result.samples[0]?.amountFoundMg).toBe(600);expect(result.samples[0]?.mgPerUnit).toBe(300);expect(result.samples[0]?.assayPercent).toBe(100);});
  it('converts micrograms to milligrams',()=>{const c=calculateCalibration(standards,{...parameters,unit:'µg/mL'});expect(calculateAssay([sample],c,0.3,{lowerPercent:null,upperPercent:null}).samples[0]?.assayPercent).toBe(100);});
  it('does not invent calibration acceptance',()=>expect(calculateCalibration(standards,parameters).status).toBe('not_assessed'));
  it('does not invent assay limits',()=>expect(calculateAssay([sample],calculateCalibration(standards,parameters),300,{lowerPercent:null,upperPercent:null}).samples[0]?.oos).toBeNull());
  it('blocks failed calibration',()=>{const c=calculateCalibration(standards,parameters);expect(()=>calculateAssay([sample],{...c,status:'failed'},300,{lowerPercent:null,upperPercent:null})).toThrow('Failed calibration');});
  it('flags outside calibration range',()=>expect(calculateAssay([{...sample,peak_area:610}],calculateCalibration(standards,parameters),300,{lowerPercent:null,upperPercent:null}).samples[0]?.flags).toContain('Outside calibration range'));
  it('rejects missing dilution factor',()=>expect(()=>calculateAssay([{...sample,dilution_factor:''}],calculateCalibration(standards,parameters),300,{lowerPercent:null,upperPercent:null})).toThrow('dilution_factor'));
  it('rejects invalid specification limits',()=>expect(assayParameters.safeParse({lowerPercent:105,upperPercent:95}).success).toBe(false));
  it('rejects constant response and insufficient concentration levels',()=>{expect(()=>calculateCalibration(standards.map(s=>({...s,peak_area:10})),parameters)).toThrow();expect(()=>calculateCalibration([standards[0]??{},standards[0]??{},standards[1]??{}],parameters)).toThrow();});
  it('flags explicit out-of-specification results',()=>expect(calculateAssay([sample],calculateCalibration(standards,parameters),500,{lowerPercent:95,upperPercent:105}).samples[0]?.oos).toBe(true));
});
describe('Mapped analytical validation',()=>{
  it('detects missing columns',()=>expect(mapRows(['area'],[['10']],{},'hplc_calibration').status).toBe('invalid'));
  it('detects invalid numeric values and duplicates',()=>{const result=mapRows(['c','a'],[['bad','10'],['bad','10']],{nominal_concentration:'c',peak_area:'a'},'hplc_calibration');expect(result.messages.some(m=>m.includes('positive finite'))).toBe(true);expect(result.messages.some(m=>m.includes('duplicate'))).toBe(true);});
  it('preserves valid mapped numerical inputs',()=>expect(mapRows(['c','a'],[['1','110']],{nominal_concentration:'c',peak_area:'a'},'hplc_calibration').rows).toEqual([{nominal_concentration:1,peak_area:110}]));
});