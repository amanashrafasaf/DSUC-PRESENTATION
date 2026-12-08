import { arrayValues, example, gridValues, reshape, storage, triplets, type Matrix } from './math.ts';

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
function size(value: number, max: number, label: string, min = 1) {
  if (value === undefined || value < min || value > max) {
    throw new Error(`${label} must be between ${min} and ${max}.`);
  }
}
function readMatrix(values: number[]) {
  const [rows, cols, ...items] = values;
  size(rows, 8, 'Rows');
  size(cols, 8, 'Columns');
  expectCount(items, rows * cols);
  return reshape(items, cols);
}

export const matrixInput = (m: Matrix) => `${m.length} ${m[0].length}\n${m.map(row => row.join(' ')).join('\n')}`;
export const arrayInput = (values: number[]) => `${values.length}\n${values.join(' ')}`;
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

const matrixSetup = `#include <stdio.h>

int main() {
    int a[8][8], rows, cols, i, j;
    if (scanf("%d %d", &rows, &cols) != 2)
        return 1;
    if (rows < 1 || rows > 8) return 1;
    if (cols < 1 || cols > 8) return 1;`;
const readGrid = `    for (i = 0; i < rows; i++) {
        for (j = 0; j < cols; j++) {
            if (scanf("%d", &a[i][j]) != 1)
                return 1;
        }
    }`;
const printGrid = `    for (i = 0; i < rows; i++) {
        for (j = 0; j < cols; j++) {
            if (j > 0) printf(" ");
            printf("%d", a[i][j]);
        }
        printf("\\n");
    }
    return 0;
}`;
const gridGuide = 'Enter rows and columns (1–8), then the values in row order.';

export const matrixExample = [[2, 4, 1, 5], [7, 8, -2, 3]];

export const programs: Program[] = [
  {
    title: 'Read an array element',
    inputGuide: 'Enter one index from 0 to 4.',
    example: '2',
    pages: [['Initialize and access', `#include <stdio.h>

int main() {
    int a[5] = {${arrayValues.join(', ')}};
    int i;
    if (scanf("%d", &i) != 1) return 1;
    if (i < 0 || i > 4) return 1;
    printf("a[%d] = %d\\n", i, a[i]);
    return 0;
}`]],
    run(values) {
      expectCount(values, 1);
      size(values[0], 4, 'Index', 0);
      return `a[${values[0]}] = ${arrayValues[values[0]]}\n`;
    },
  },
  {
    title: 'Read and display a list',
    inputGuide: 'Enter the number of elements (1–10), then the elements.',
    example: arrayInput(arrayValues),
    pages: [
      ['Read the size and values', `#include <stdio.h>

int main() {
    int a[10], n, i;
    if (scanf("%d", &n) != 1) return 1;
    if (n < 1 || n > 10) return 1;
    for (i = 0; i < n; i++) {
        if (scanf("%d", &a[i]) != 1)
            return 1;
    }`],
      ['Display in index order', `    for (i = 0; i < n; i++) {
        if (i > 0) printf(" ");
        printf("%d", a[i]);
    }
    printf("\\n");
    return 0;
}`],
    ],
    run([n, ...values]) {
      size(n, 10, 'Array size');
      expectCount(values, n);
      return values.join(' ') + '\n';
    },
  },
  {
    title: 'Read and display a grid',
    inputGuide: gridGuide,
    example: matrixInput(gridValues),
    pages: [['Set the dimensions', matrixSetup], ['Read the values', readGrid], ['Display the grid', printGrid]],
    run(values) {
      return readMatrix(values).map(row => row.join(' ')).join('\n') + '\n';
    },
  },
  {
    title: 'Display a matrix and its order',
    inputGuide: gridGuide,
    example: matrixInput(matrixExample),
    pages: [
      ['Set the dimensions', matrixSetup], ['Fill the matrix', readGrid],
      ['Print the order and entries', `    printf("Order: %d x %d\\n", rows, cols);\n${printGrid}`],
    ],
    run(values) {
      const m = readMatrix(values);
      return `Order: ${m.length} x ${m[0].length}\n${m.map(row => row.join(' ')).join('\n')}\n`;
    },
  },
  {
    title: 'Count zeros in a matrix',
    inputGuide: gridGuide,
    example: matrixInput(example),
    pages: [
      ['Set the dimensions', matrixSetup.replace('i, j;', 'i, j, zeros = 0, total;')],
      ['Read the values', readGrid],
      ['Count the zeros', `    for (i = 0; i < rows; i++) {
        for (j = 0; j < cols; j++) {
            if (a[i][j] == 0) zeros++;
        }
    }
    total = rows * cols;
    printf("Zeros: %d\\n", zeros);
    printf("Non-zero: %d\\n", total - zeros);`],
      ['Check for a majority', `    if (zeros > total / 2)
        printf("Most entries are zero.\\n");
    else
        printf("At most half are zero.\\n");
    return 0;
}`],
    ],
    run(values) {
      const m = readMatrix(values);
      const total = m.length * m[0].length;
      const nonzero = triplets(m).length;
      return `Zeros: ${total - nonzero}\nNon-zero: ${nonzero}\n${total - nonzero > total / 2 ? 'Most entries are zero.' : 'At most half are zero.'}\n`;
    },
  },
  {
    title: 'Store the non-zero entries',
    inputGuide: gridGuide,
    example: matrixInput(example),
    pages: [
      ['Reserve space and read the size', matrixSetup.replace('i, j;', 'i, j, k = 0;\n    int compact[3][64];')],
      ['Read the values', readGrid],
      ['Collect the coordinates', `    // One column per stored entry.
    for (i = 0; i < rows; i++) {
        for (j = 0; j < cols; j++) {
            if (a[i][j] != 0) {
                compact[0][k] = i;
                compact[1][k] = j;
                compact[2][k] = a[i][j];
                k++;
            }
        }
    }`],
      ['Print one triplet per line', `    printf("Row Column Value\\n");
    for (i = 0; i < k; i++) {
        printf("%d %d %d\\n", compact[0][i],
               compact[1][i], compact[2][i]);
    }
    return 0;
}`],
    ],
    run(values) {
      const entries = triplets(readMatrix(values));
      return 'Row Column Value\n' + entries.map(entry => entry.join(' ') + '\n').join('');
    },
  },
  {
    title: 'Compare storage sizes',
    inputGuide: 'Enter rows, columns (1–10), and the number of non-zero entries.',
    example: '4 5 6',
    pages: [
      ['Read the sizes', `#include <stdio.h>

int main() {
    int rows, cols, n, total;
    if (scanf("%d %d %d", &rows, &cols, &n) != 3)
        return 1;
    if (rows < 1 || rows > 10) return 1;
    if (cols < 1 || cols > 10) return 1;
    total = rows * cols;
    if (n < 0 || n > total) return 1;`],
      ['Calculate the bytes', `    // Use 4 bytes per integer.
    printf("Ordinary: %d bytes\\n", total * 4);
    printf("No header: %d bytes\\n", 3 * n * 4);
    printf("With header: %d bytes\\n",
           3 * (n + 1) * 4);
    return 0;
}`],
    ],
    run(values) {
      expectCount(values, 3);
      const [rows, cols, n] = values;
      size(rows, 10, 'Rows');
      size(cols, 10, 'Columns');
      size(n, rows * cols, 'Non-zero entries', 0);
      const [ordinary, compact, header] = storage(rows, cols, n);
      return `Ordinary: ${ordinary} bytes\nNo header: ${compact} bytes\nWith header: ${header} bytes\n`;
    },
  },
];
