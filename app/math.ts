export type Matrix = number[][];
export type Entry = [row: number, column: number, value: number];
export const example: Matrix = [[0,0,5,0,0],[0,0,0,0,8],[2,0,0,-3,0],[0,0,0,0,0]];
export const zeros = (rows: number, cols: number): Matrix => Array.from({length:rows}, () => Array<number>(cols).fill(0));
export const integer = (value: string, limit = 999) => Math.max(-limit, Math.min(limit, Math.trunc(Number(value) || 0)));
export const resize = (m: Matrix, rows: number, cols: number): Matrix => zeros(rows,cols).map((row,r)=>row.map((_,c)=>m[r]?.[c] ?? 0));
export const transpose = (m: Matrix): Matrix => m[0].map((_,c)=>m.map(row=>row[c]));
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
export function csr(m: Matrix) {
  const entries=triplets(m);
  const pointers=[0];
  m.forEach(row=>pointers.push(pointers[pointers.length-1]+row.filter(Boolean).length));
  return { values:entries.map(e=>e[2]), columns:entries.map(e=>e[1]), pointers };
}
export function storage(rows: number, cols: number, nnz: number, bytes: number) {
  return [rows*cols,3*(nnz+1),3*nnz,2*nnz+rows+1].map(n=>n*bytes);
}
export function randomMatrix(rows: number, cols: number, zeroRate = .65): Matrix {
  return zeros(rows,cols).map(row=>row.map(()=>Math.random()<zeroRate?0:(Math.random()<.25?-1:1)*(1+Math.floor(Math.random()*9))));
}
export function cArray(m: Matrix) {
  return `int a[${m.length}][${m[0].length}] = {\n${m.map(row=>`    { ${row.join(', ')} }`).join(',\n')}\n};`;
}
export function cProgram(m: Matrix) {
  return [
    '#include <stdio.h>', '', 'int main(void) {',
    `    enum { ROWS = ${m.length}, COLS = ${m[0].length} };`,
    '    int a[ROWS][COLS] = {',
    ...m.map(row=>`        { ${row.join(', ')} },`),
    '    };',
    '    int triplet[ROWS * COLS + 1][3];',
    '    int k = 1; // Reserve row 0 for the header',
    '    triplet[0][0] = ROWS;',
    '    triplet[0][1] = COLS;',
    '    for (int i = 0; i < ROWS; i++) {',
    '        for (int j = 0; j < COLS; j++) {',
    '            if (a[i][j] != 0) {',
    '                triplet[k][0] = i;',
    '                triplet[k][1] = j;',
    '                triplet[k][2] = a[i][j];',
    '                k++;',
    '            }',
    '        }',
    '    }',
    '    triplet[0][2] = k - 1;',
    '    for (int r = 0; r < k; r++) {',
    '        printf("%d %d %d\\n", triplet[r][0], triplet[r][1], triplet[r][2]);',
    '    }',
    '    return 0;',
    '}'
  ];
}
export function cTrace(m: Matrix) {
  const actions = [{ line: 'int k =', processed: 0, entry: undefined as Entry | undefined, k: 1, printed: 0 }];
  let processed=0;
  let k=1;
  for (const entry of scan(m)) {
    const [r,c,value]=entry;
    if(c===0) actions.push({line:'for (int i',processed,entry:[r,-1,0],k,printed:0});
    actions.push({line:'for (int j',processed,entry,k,printed:0});
    actions.push({line:'if (a[i]',processed,entry,k,printed:0});
    processed++;
    if(value!==0) {
      actions.push({line:'triplet[k][2]',processed,entry,k,printed:0});
      k++;
      actions.push({line:'k++;',processed,entry,k,printed:0});
    }
  }
  actions.push({line:'triplet[0][2]',processed,entry:undefined,k,printed:0});
  for(let printed=1;printed<=k;printed++) actions.push({line:'printf(',processed,entry:undefined,k,printed});
  return actions;
}
