export const chapters = [
  {title:'Beyond Zero', tag:'Introduction', desc:'An interactive exploration of sparse matrices.', note:'Ask the room what they notice first in the matrix.', time:1},
  {title:'What is an array?', tag:'Foundations', desc:'Give the numbers an order. Each value has a position called an index.', note:'Place a token at index 0 and ask the audience to predict its address.', time:3},
  {title:'From one dimension to two', tag:'Foundations', desc:'Organize a sequence into rows and columns, then follow C through memory.', note:'Switch layouts and step the nested loops. The row stays fixed as the column advances.', time:4},
  {title:'Understanding matrices', tag:'Foundations', desc:'A matrix is a rectangular arrangement of numbers. A two-dimensional array can hold it in C.', note:'Transpose a rectangular example and point out its new order.', time:3},
  {title:'Discovering sparsity', tag:'Sparsity', desc:'Watch what happens to the density as more values become zero.', note:'Move between the presets and count the remaining entries.', time:3},
  {title:'Sparse data in the wild', tag:'Applications', desc:'Discover the same pattern in networks, recommendations, and digital images.', note:'Invite an audience member to draw a pixel or connect two nodes.', time:4},
  {title:'Triplet representation', tag:'Representation', desc:'Scan the matrix in row-major order and store each non-zero value with its coordinates.', note:'Pause at a zero and a non-zero. Read the header before completing the scan.', time:5},
  {title:'Build it yourself', tag:'Practice', desc:'Fill the table in row-major order using the coordinates and values of the non-zero cells.', note:'Let the audience pick the first entry and explain its three fields.', time:3},
  {title:'Reconstruct the matrix', tag:'Representation', desc:'Read the dimensions, fill a matrix with zeros, then place each stored value back.', note:'Watch the equality indicator change after the final entry.', time:3},
  {title:'Array-based representations', tag:'Representation', desc:'Store coordinates together in rows or in three parallel arrays.', note:'Explain that equal array indices refer to the same non-zero entry. CSR is optional.', time:4},
  {title:'Memory comparison lab', tag:'Analysis', desc:'Change the dimensions and density to compare the number of bytes each layout needs.', note:'Show cases with both sparse and dense inputs. Compare the triplet header overhead.', time:3},
  {title:'Implement it in C', tag:'Code', desc:'Follow a simulated execution of a complete C program, one step at a time.', note:'Watch i, j, and k while stepping through the first non-zero entry.', time:5},
  {title:'Audience challenge', tag:'Quiz', desc:'Test your intuition with seven quick questions about arrays, sparsity, and storage.', note:'Invite the room to agree on an answer before revealing the explanation.', time:4},
  {title:'Same information. Less storage.', tag:'Conclusion', desc:'For a sufficiently sparse matrix, stored positions and values are enough to recover the whole grid.', note:'Recap indexing, coordinate storage, reconstruction, and the storage trade-off.', time:2}
];
export const team=['Aman','Sreethu','Liandra','Aleesa','Hanin','Anand','Zaman'];
