export type Matrix = number[][];
export type Entry = [row: number, column: number, value: number];
export const arrayValues = [10, 20, 30, 40, 50];
export const gridValues = [[10, 20, 30], [40, 50, 60]];
export const example: Matrix = [[0,0,3,0,4],[0,0,5,7,0],[0,0,0,0,0],[0,2,6,0,0]];
export const zeros = (rows: number, cols: number): Matrix => Array.from({length:rows}, () => Array<number>(cols).fill(0));
export const integer = (value: string, limit = 999) => Math.max(-limit, Math.min(limit, Math.trunc(Number(value) || 0)));
export const resize = (m: Matrix, rows: number, cols: number): Matrix => zeros(rows,cols).map((row,r)=>row.map((_,c)=>m[r]?.[c] ?? 0));
export const edit = (m: Matrix, i: number, value: number): Matrix => m.map((row,r)=>row.map((old,c)=>r*m[0].length+c===i?value:old));
export function swap<T>(items: T[], a: number, b: number): T[] {
  const result = [...items];
  [result[a],result[b]]=[result[b],result[a]];
  return result;
}
export const reshape = (values: number[], cols: number): Matrix => Array.from({length:values.length/cols},(_,r)=>values.slice(r*cols,(r+1)*cols));
export function scan(m: Matrix) {
  return m.flatMap((row,r)=>row.map((value,c):Entry=>[r,c,value]));
}
export function triplets(m: Matrix, steps = Infinity): Entry[] {
  return scan(m).slice(0,steps).filter(([, ,value])=>value!==0);
}
export function tripletArray(m: Matrix): Entry[] {
  const entries=triplets(m);
  return [[m.length,m[0].length,entries.length],...entries];
}
export function reconstruct(table: Entry[], count = Infinity): Matrix {
  const [[rows,cols],...entries]=table;
  const m=zeros(rows,cols);
  entries.slice(0,count).forEach(([r,c,v])=>{m[r][c]=v;});
  return m;
}
export const fields = ['Row', 'Column', 'Value'] as const;
export function coordinateRows(entries: Entry[]) {
  return fields.map((_, column) => entries.map(entry => entry[column]));
}
export function storage(rows: number, cols: number, nnz: number, bytes = 4) {
  return [rows * cols, 3 * nnz, 3 * (nnz + 1)].map(n => n * bytes);
}
export function randomMatrix(rows: number, cols: number, zeroRate = .65): Matrix {
  return zeros(rows,cols).map(row=>row.map(()=>Math.random()<zeroRate?0:(Math.random()<.25?-1:1)*(1+Math.floor(Math.random()*9))));
}
export function cArray(m: Matrix) {
  return `int a[${m.length}][${m[0].length}] = {\n${m.map(row=>`    { ${row.join(', ')} }`).join(',\n')}\n};`;
}
