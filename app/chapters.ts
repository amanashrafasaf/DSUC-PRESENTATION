export const topic = 'Sparse Matrix and its Representations Using Arrays';
export const course = 'Data Structures Using C · BCA Semester 2';
export const college = 'Rajagiri College of Social Sciences';
export const reference = 'https://www.geeksforgeeks.org/dsa/sparse-matrix-representation/';
export const team = ['Aman (Team Leader)', 'Sreethu', 'Liandra', 'Aleesa', 'Hanin', 'Anand', 'Zaman'];

export const chapters = [
  {title:'Beyond Zero', tag:'Opening', desc:topic, note:'Ask the room what stands out in the matrix.', time:1},
  {title:'Introduction to arrays', tag:'Foundations', desc:'An array stores values of the same type together. Give each number an indexed position.', note:'Have the audience pick a number and tell you where to place it.', time:2},
  {title:'Single-dimensional arrays', tag:'Foundations', desc:'Declare a list, give it starting values, and use an index to read one element.', note:'Point to index 0, then predict what the loop displays.', time:3},
  {title:'Two-dimensional arrays', tag:'Foundations', desc:'Arrange the same sequence in rows and columns. Follow two loops through the grid.', note:'Watch the column change before the row changes.', time:4},
  {title:'Introduction to matrices', tag:'Foundations', desc:'A matrix is a rectangular arrangement of numbers. Its order is rows × columns.', note:'Compare the square, rectangular and all-zero examples.', time:3},
  {title:'What is a sparse matrix?', tag:'Sparsity', desc:'A sparse matrix is a matrix in which most of the elements are zero.', note:'Hold the size fixed and replace values with zeros. Ask whether the ordinary array gets smaller.', time:4},
  {title:'Sparse matrix representation using arrays', tag:'Representation', desc:'Keep the row index, column index, and value of each non-zero element.', note:'Step past a zero, collect a non-zero entry, then switch to the layout used in the reference.', time:8},
  {title:'Implementation, advantages and conclusion', tag:'Application', desc:'Follow the C loops, compare storage, and test what you learned.', note:'Run the simulation, show a case that uses more storage, then finish with the audience quiz.', time:7},
];
