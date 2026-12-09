import { arrayValues, example, gridValues, type Matrix } from './math.ts';

export const matrixInput = (m: Matrix) => `${m.length} ${m[0].length}\n${m.map(row => row.join(' ')).join('\n')}`;
export const arrayInput = (a: number[]) => `${a.length}\n${a.join(' ')}`;

export const programs = [
  { title: "Single-Dimensional Array", kind: "list", example: arrayInput(arrayValues), code: String.raw`#include<stdio.h>
void main()
{
    int n,i;
    printf("enter the number of elements:");
    scanf("%d",&n);
    int a[n];
    for(i=0;i<n;i++)
    {
        printf("Enter a[%d]: ",i);
        scanf("%d",&a[i]);
    }
    for(i=0;i<n;i++)
    {
        printf("%d\t",a[i]);
    }

}` },
  { title: "Two-Dimensional Array", kind: "grid", example: matrixInput(gridValues), code: String.raw`#include<stdio.h>
int main()
{
    int r,c,i,j;
    printf("Enter the rows and columns: ");
    scanf("%d %d",&r,&c);
    int a[r][c];
    for(i=0;i<r;i++)
    {
        for(j=0;j<c;j++)
        {
${' '.repeat(12)}
            printf("Enter a [%d][%d]: ",i,j);
            scanf("%d",&a[i][j]);
        }
    }
    for(i=0;i<r;i++)
    {
        for(j=0;j<c;j++)
        {
            printf("%d\t",a[i][j]);
        }
        printf("\n");
    }
}` },
  { title: "Sparse Matrix", kind: "sparse", example: matrixInput(example), code: String.raw`#include <stdio.h>
void main()
{
    int r,c,i,j,z,nz;
    z=nz=0;
    printf("Enter the number of rows and columns: ");
    scanf("%d %d",&r,&c);
    int a[r][c];
    for(i=0;i<r;i++)
    {
        for(j=0;j<c;j++)
        {
            printf("Enter a[%d][%d]: ",i,j);
            scanf("%d",&a[i][j]);
        }
    }
    for(i=0;i<r;i++)
    {
        for(j=0;j<c;j++)
        {
            printf("%d\t",a[i][j]);
        }
        printf("\n");
    }
    for(i=0;i<r;i++)
    {
        for(j=0;j<c;j++)
        {
            if(a[i][j]==0)
                z++;
            else
                nz++;
        }
    }
    if (z > nz)
    {
        printf("The matrix is sparse\n");
        printf("The number of zeros is %d",z);
    }
    else
        printf("The matrix is not sparse");
}` },
] as const;

export type Program = typeof programs[number];
export const source = (program: Program) => program.code + '\n';

export function runProgram(program: Program, input: string, { echo = true } = {}) {
  const text = input.trim();
  if (!/^[-+]?\d+(?:\s+[-+]?\d+)*$/.test(text)) throw new Error('Enter whole numbers separated by spaces or new lines.');
  const entries = text.split(/\s+/);
  const numbers = entries.map(Number);
  const list = program.kind === 'list';
  const [rows, columns] = list ? [1, numbers[0]] : numbers;
  const values = numbers.slice(list ? 1 : 2);
  const limit = list ? 10 : 8;
  if (rows < 1 || rows > limit || !(columns >= 1 && columns <= limit)) throw new Error(`Enter dimensions from 1 to ${limit}.`);
  if (values.length !== rows * columns) throw new Error(`Enter ${rows * columns} integers after the dimensions.`);
  if (values.some(value => value < -2147483648 || value > 2147483647)) throw new Error('Enter values in the 32-bit signed integer range.');

  const sparse = program.kind === 'sparse';
  const heading = list ? 'enter the number of elements:' : sparse ? 'Enter the number of rows and columns: ' : 'Enter the rows and columns: ';
  const prompts = values.map((_, i) => list ? `Enter a[${i}]: ` : `Enter a${sparse ? '' : ' '}[${Math.floor(i / columns)}][${i % columns}]: `);
  const matrix = Array.from({length: rows}, (_, i) => values.slice(i * columns, (i + 1) * columns).join('\t') + '\t');
  const printed = matrix.join('\n') + (list ? '' : '\n');
  const zeros = values.filter(value => value === 0).length;
  const verdict = zeros > values.length - zeros ? `The matrix is sparse\nThe number of zeros is ${zeros}` : 'The matrix is not sparse';
  const dimensionCount = list ? 1 : 2;
  const dimensions = echo ? entries.slice(0, dimensionCount).join(' ') + '\n' : '';
  const transcript = prompts.map((prompt, i) => prompt + (echo ? entries[i + dimensionCount] + '\n' : '')).join('');
  return heading + dimensions + transcript + printed + (sparse ? verdict : '');
}
