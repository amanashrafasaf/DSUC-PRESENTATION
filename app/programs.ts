import { example, reshape, triplets, type Matrix } from './math.ts';

export type Program = {
  title: string;
  inputGuide: string;
  example: string;
  pages: readonly (readonly [string, string])[];
  run: (values: number[]) => string;
};

function expectCount(values: number[], count: number) {
  if (values.length !== count) throw new Error(`Enter ${count} integers. There are ${values.length} now.`);
}
function checkDimension(value: number, label: string) {
  if (value === undefined || value < 1 || value > 8) {
    throw new Error(`${label} must be between 1 and 8.`);
  }
}
function readMatrix(values: number[]) {
  const [rows, cols, ...items] = values;
  checkDimension(rows, 'Rows');
  checkDimension(cols, 'Columns');
  expectCount(items, rows * cols);
  return reshape(items, cols);
}

export const matrixInput = (m: Matrix) => `${m.length} ${m[0].length}\n${m.map(row => row.join(' ')).join('\n')}`;
export const source = (program: Program) => program.pages.map(([, code]) => code).join('\n') + '\n';

export function runProgram(program: Program, input: string) {
  const text = input.trim();
  if (!/^[-+]?\d+(?:\s+[-+]?\d+)*$/.test(text)) throw new Error('Enter whole numbers separated by spaces or new lines.');
  const values = text.split(/\s+/).map(Number);
  if (values.some(value => !Number.isInteger(value) || Math.abs(value) > 999)) {
    throw new Error('Use integers from −999 to 999.');
  }
  return program.run(values);
}

const dimensionPrompt = 'Enter the number of rows and columns:';
const matrixPrompt = 'Enter the matrix elements:';
const outputHeading = 'Row Column Value';

export const sparseProgram: Program = {
  title: 'Represent a sparse matrix using triplets',
  inputGuide: 'Enter rows and columns (1–8), then the values in row order.',
  example: matrixInput(example),
  pages: [
    ['Read the dimensions', `/* Program to represent a sparse matrix using triplets. */
#include <stdio.h>

int main()
{
   int rows, cols, i, j, k = 0;
   int a[8][8];
   int compact[3][64];

   printf("${dimensionPrompt}\\n");
   if (scanf("%d %d", &rows, &cols) != 2)
      return 1;
   if (rows < 1 || rows > 8 || cols < 1 || cols > 8)
      return 1;
`],
    ['Read the matrix', `   printf("${matrixPrompt}\\n");
   for (i = 0; i < rows; i++)
   {
      for (j = 0; j < cols; j++)
      {
         if (scanf("%d", &a[i][j]) != 1)
            return 1;
      }
   }
`],
    ['Store the non-zero entries', `   for (i = 0; i < rows; i++)
   {
      for (j = 0; j < cols; j++)
      {
         if (a[i][j] != 0)
         {
            compact[0][k] = i;
            compact[1][k] = j;
            compact[2][k] = a[i][j];
            k++;
         }
      }
   }
`],
    ['Display the triplets', `   printf("${outputHeading}\\n");
   for (i = 0; i < k; i++)
   {
      printf("%d %d %d\\n", compact[0][i],
             compact[1][i], compact[2][i]);
   }
   return 0;
}`],
  ],
  run(values) {
    const entries = triplets(readMatrix(values));
    return [dimensionPrompt, matrixPrompt, outputHeading, ...entries.map(entry => entry.join(' '))].join('\n') + '\n';
  },
};
