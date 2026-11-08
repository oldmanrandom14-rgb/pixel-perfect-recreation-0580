import { queryOptions } from '@tanstack/react-query';
import { getHplc } from './hplc.functions';
export const hplcQuery=queryOptions({queryKey:['laboratory','hplc'],queryFn:()=>getHplc()});