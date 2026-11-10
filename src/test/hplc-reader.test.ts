import { describe,it,expect } from 'vitest';
import { readAnalyticalFile } from '@/lib/hplc-reader';
const bytes=(s:string)=>new TextEncoder().encode(s).buffer;
describe('Delimited HPLC originals',()=>{
  it('reads quoted CSV and preserves cell text',async()=>{expect(await readAnalyticalFile(bytes('sample,area\n"S,1",110\n'),'run.csv')).toMatchObject({headers:['sample','area'],rows:[['S,1','110']]});});
  it('reads tab-delimited TXT',async()=>expect((await readAnalyticalFile(bytes('c\ta\n1\t110\n'),'run.txt')).rows).toEqual([['1','110']]));
  it('rejects duplicate headers',async()=>expect(readAnalyticalFile(bytes('c,c\n1,2'),'run.csv')).rejects.toThrow('unique'));
  it('rejects row-width mismatches',async()=>expect(readAnalyticalFile(bytes('c,a\n1,2,3'),'run.csv')).rejects.toThrow('column count'));
});