import { queryOptions } from '@tanstack/react-query';
import { getLab } from './lab.functions';
export const labQuery = queryOptions({queryKey:['lab-foundation'],queryFn:()=>getLab()});