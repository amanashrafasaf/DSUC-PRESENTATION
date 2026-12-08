import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLeft, Download } from 'lucide-react';
import { college, course, reference, team, topic } from '../chapters';
import { cArray, example, fields } from '../math';
import { pdfPath } from '../public-links';
import { CopyProgram } from './CopyProgram';
import { programs, runProgram, source } from '../programs';
import { arrayValues, articleRows, columns, contents, count, entries, gridValues, memory, percentZero, revision, rows, total, zeroCount } from './content';

export const metadata: Metadata = {
  title: `Study notes — ${topic}`,
  description: 'Printable BCA study notes with C code and worked sparse matrix examples.',
};

function Part({n,children}:{n:number,children:ReactNode}) {
  const [id,title]=contents[n-1];
  return <section id={id} className="notes-part"><h2><span>{String(n).padStart(2,'0')}</span>{title}</h2>{children}</section>;
}
function Grid({values,label}:{values:number[][],label:string}) {
  return <table className="notes-grid"><caption>{label}</caption><thead><tr><th scope="col">Index</th>{values[0].map((_,i)=><th key={i} scope="col">{i}</th>)}</tr></thead>
    <tbody>{values.map((row,i)=><tr key={i}><th scope="row">{values.length===1?'Value':i}</th>{row.map((value,j)=><td className={value===0?'printed-zero':undefined} key={j}>{value}</td>)}</tr>)}</tbody></table>;
}
function Program({children}:{children:string}) {return <pre className="notes-code"><code>{children}</code></pre>;}

export default function Notes() {
  return <main className="notes-page">
    <nav className="notes-toolbar" aria-label="Study notes links"><Link href="/"><ArrowLeft size={17}/> Presentation</Link><a href={pdfPath} download>Download Notes <Download size={17}/></a></nav>
    <div className="notes-layout">
      <aside className="notes-toc"><h2>Contents</h2><ol>{contents.map(([id,title])=><li key={id}><a href={`#${id}`}>{title}</a></li>)}</ol></aside>
      <article className="notes-article">
        <div className="print-sheet">
          <header className="notes-title"><p>Beyond Zero · Study notes</p><h1>{topic}</h1><p>{course}<br/>{college}<br/>Module 1 · Section 1.2 · Session 4</p></header>
          <Part n={1}><p>An <strong>array</strong> groups a fixed number of values of the same type under one name. Each value is an <strong>element</strong>. Its position is its <strong>index</strong>. With one name, we can process all the elements with a loop.</p><Grid values={[arrayValues]} label="Array a with five integer elements"/></Part>
          <Part n={2}><p>Declare the type, name and size. The braces supply the starting values. C counts from 0, so <code>a[2]</code> is the third element and holds 30.</p><p>To read values from the keyboard, use another loop with <code>scanf(&quot;%d&quot;, &amp;a[i]);</code> inside it. Stay within indices 0 through 4.</p></Part>
          <Part n={3}><p>A two-dimensional array uses two indices. The first selects a row and the second selects a column. Here <code>a[1][2]</code> is 60. Use an outer loop for rows and an inner loop for columns.</p><Program>{cArray(gridValues)}</Program></Part>
          <Part n={4}><p>A <strong>matrix</strong> is a rectangular arrangement of numbers. Its <strong>order</strong> is rows × columns. A matrix is square when rows and columns are equal, rectangular when they differ, and zero when every entry is zero. A C two-dimensional array can hold the values of a matrix.</p></Part>
        </div>
        <div className="print-sheet">
          <Part n={5}><p>A <strong>sparse matrix</strong> is a matrix in which most of the elements are zero. A non-zero entry is any value other than 0, including negative values.</p></Part>
          <Part n={6}><p>A dense matrix has relatively many non-zero entries. The worked matrix has {count} non-zero entries out of {total}. Its {zeroCount} zeros make up {percentZero}% of the grid.</p></Part>
          <Part n={7}><p>An ordinary 2D array still has a place for every entry. To take advantage of the zeros, store the position and value of each non-zero entry.</p></Part>
          <Part n={8}><p>Read each row left to right, then move to the next row. If a value is non-zero, record its <strong>row index, column index and value</strong>. The three-column view puts one triplet in each row. Keep the original dimensions and the number of entries separately. An optional header convention stores these three numbers as the first row, so here that row would be <code>{rows} {columns} {count}</code>.</p><p>GeeksforGeeks shows the same data in <strong>three rows and {count} columns</strong>, one entry per column. Its first row lists row indices, its second lists column indices, and its third lists values. The dimensions and count are separate.</p></Part>
          <Part n={9}>
            <div className="notes-diagrams"><Grid values={example} label="Original matrix with row and column indices"/>
              <table className="notes-grid"><caption>Compact array with three columns</caption><thead><tr>{fields.map(field=><th key={field} scope="col">{field}</th>)}</tr></thead><tbody>
                {entries.map(([r,c,v])=><tr key={`${r}-${c}`}><td>{r}</td><td>{c}</td><td>{v}</td></tr>)}
              </tbody></table></div>
            <p>Skip <code>a[0][0]</code> and <code>a[0][1]</code>. At <code>a[0][2]</code>, write <code>(0, 2, 3)</code>. Continuing the scan produces the table above. In the reference layout the same data reads:</p>
            <Program>{articleRows.map((row,i)=>`${fields[i].padEnd(7)} ${row.join('  ')}`).join('\n')}</Program>
            <p>To rebuild, make a {rows} × {columns} grid of zeros. Set <code>a[0][2]</code> to 3, <code>a[0][4]</code> to 4, then place the remaining stored values the same way.</p>
          </Part>
        </div>
        {programs.map((program,i)=><div className="print-sheet notes-program" key={program.title} id={`c-program-${i+1}`}>
          {i===0&&<><Part n={10}><p>Each teaching chapter includes one C program. The browser simulates its output. The source below can be compiled and run in a standard C environment.</p>
            <ol className="program-index">{programs.map((item,j)=><li key={item.title}><a href={`#c-program-${j+1}`}>{item.title}</a></li>)}</ol></Part>
            <Part n={11}><p>Enter the sample input in the order shown. The examples accept integers separated by spaces or new lines.</p></Part></>}
          <section className="notes-part">
            <h2><span>{String(i+1).padStart(2,'0')}</span>{program.title}</h2>
            <p>{program.inputGuide}</p>
            {i===5&&<p><code>compact[0][k]</code> stores a row index, <code>compact[1][k]</code> a column index and <code>compact[2][k]</code> a value. This follows the reference layout in memory. Printing each triplet on its own line makes the output a three-column table. A header is optional and is counted separately below.</p>}
            {i===6&&<p>The calculation compares populated entries assuming four bytes per integer. The headerless figure excludes separate dimension and count information.</p>}
            <CopyProgram program={source(program)}/><Program>{source(program).trimEnd()}</Program>
            <div className="notes-diagrams"><div><h3>Sample input</h3><Program>{program.example}</Program></div><div><h3>Sample output</h3><Program>{runProgram(program,program.example).trimEnd()}</Program></div></div>
          </section>
        </div>)}
        <div className="print-sheet">
          <Part n={12}>
            <p>Let <code>r</code> be rows, <code>c</code> columns, and <code>n</code> non-zero entries. The example uses <code>r = {rows}</code>, <code>c = {columns}</code>, <code>n = {count}</code> and assumes 4 bytes per integer.</p>
            <table className="notes-grid comparison-table"><caption>Stored data for the worked example</caption><thead><tr><th scope="col">Layout</th><th scope="col">Formula</th><th scope="col">Integers</th><th scope="col">Bytes</th></tr></thead><tbody>
              {['Ordinary matrix','Triplets, no header','Triplets, with header'].map((label,i)=><tr key={label}><th scope="row">{label}</th><td>{['r × c','3 × n','3 × (n + 1)'][i]}</td><td>{memory[i]/4}</td><td>{memory[i]}</td></tr>)}
            </tbody></table>
            <p>The headerless figure excludes the dimensions and count. These figures describe stored entries. The fixed-size C program reserves <code>64 × 3 = 192</code> compact-array integers in addition to its input array.</p>
          </Part>
          <Part n={13}><h3>Advantages</h3><p>Triplets can reduce the stored data when the non-zero entry count is small enough. They also allow a loop to visit only stored entries.</p><h3>Disadvantages</h3><p>Two indices accompany every stored value. A dense grid usually takes less space in ordinary form. Looking up a position in a list of triplets can require searching the list, while the ordinary array supports direct indexing.</p></Part>
          <Part n={14}><ul><li><strong>Images.</strong> A mostly black image can record the coordinates and brightness values of its lit pixels.</li><li><strong>Document counts.</strong> A table of words per document can record only the words that occur.</li><li><strong>Measurements.</strong> When many measured positions are zero, store the coordinates and values of the positions with readings other than zero.</li></ul></Part>
        </div>
        <div className="print-sheet">
          <Part n={15}><ol className="notes-revision">{revision.map(([q,a])=><li key={q}><strong>{q}</strong><p>{a}</p></li>)}</ol></Part>
          <Part n={16}><p>GeeksforGeeks, <cite>Sparse Matrix and its Representations, Set 1</cite>, Method 1 using arrays. The classroom example and coordinate convention follow this section.</p><p><a className="notes-reference" href={reference}>{reference}</a></p><p><strong>Team.</strong> {team.join(' · ')}</p><p>{college} · {course}</p></Part>
        </div>
      </article>
    </div>
  </main>;
}
