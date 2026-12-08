import { cProgram, consoleRows, coordinateRows, example, storage, triplets } from '../math';

export { arrayValues, gridValues } from '../math';
export const entries = triplets(example);
export const rows = example.length;
export const columns = example[0].length;
export const count = entries.length;
export const total = rows * columns;
export const zeroCount = total - count;
export const percentZero = zeroCount * 100 / total;
export const articleRows = coordinateRows(entries);
export const program = cProgram(example).join('\n');
export const sampleInput = example.map(row => row.join(' ')).join('\n');
export const sampleOutput = consoleRows(entries);
export const memory = storage(rows, columns, count);

export const contents = [
  ['intro-array', 'Introduction to arrays'], ['one-d', 'Single-dimensional arrays'],
  ['two-d', 'Two-dimensional arrays'], ['matrices', 'Introduction to matrices'],
  ['sparse', 'Sparse matrix definition'], ['dense', 'Dense and sparse matrices'],
  ['need', 'Why use a compact representation?'], ['representation', 'Representation using arrays'],
  ['example', 'Worked conversion and reconstruction'], ['program', 'C implementation'],
  ['output', 'Sample input and output'], ['storage', 'Memory comparison'],
  ['advantages', 'Advantages and disadvantages'], ['applications', 'Applications'],
  ['revision', 'Revision questions and answers'], ['references', 'References and credits'],
] as const;

export const revision = [
  ['What does int a[5] declare?', 'An array named a that contains five integers. Its indices are 0 to 4.'],
  ['What is a[1][2] in the two-row example?', '60. Index 1 selects the second row and index 2 selects its third column.'],
  ['How do you calculate the percentage of zeros?', 'Divide the number of zero entries by the total entry count and multiply by 100. In the worked matrix, 14 ÷ 20 × 100 = 70%.'],
  ['What is the triplet for the 7 in the worked matrix?', '(1, 3, 7). The 7 is in the second row and fourth column with zero-based indices.'],
  ['What information is required to rebuild the matrix?', 'Its original dimensions and all non-zero triplets. Fill the original-sized grid with zeros, then insert every stored value at its coordinates.'],
  ['Does the worked example save space with a header row?', 'No. It needs 21 integers with a header and 20 in the ordinary matrix. The headerless entry data uses 18 integers before counting separate information.'],
  ['How many entry integers does a 6 × 6 matrix with 4 non-zero entries use?', 'The ordinary array uses 36 integers. The compact array stores 12 without a header or 15 with a header. At 4 bytes each these are 144 B, 48 B and 60 B respectively.'],
] as const;
