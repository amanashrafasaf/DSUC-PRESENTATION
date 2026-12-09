import Link from 'next/link';
import { ArrowLeft, Download } from 'lucide-react';
import { college, course, reference, team, topic } from '../chapters';
import { pdfPath } from '../public-links';
import { programs, runProgram, source } from '../programs';
import { CopyProgram } from './CopyProgram';

export default function Notes() {
  return <main className="notes-page">
    <nav className="notes-toolbar" aria-label="Study notes links"><Link href="/"><ArrowLeft size={17}/> Presentation</Link><a href={pdfPath} download>Download Notes <Download size={17}/></a></nav>
    <article className="notes-article">
      <div className="print-sheet">
        <header className="notes-title"><p>Beyond Zero · Study notes</p><h1>{topic}</h1><p>{course}<br/>{college}</p></header>
        <section className="notes-part"><h2>Introduction to arrays</h2><p>An array groups values of the same type under one name. The index gives an element’s position. C indices start at zero.</p></section>
        <section className="notes-part"><h2>Single-dimensional arrays</h2><p>A single index selects an element. For <code>int a[3] = {'{10, 20, 30}'}</code>, <code>a[1]</code> is 20.</p></section>
        <section className="notes-part"><h2>Two-dimensional arrays</h2><p><code>int a[2][3]</code> has two rows and three columns. <code>a[1][2]</code> selects the second row and third column. Use an outer loop for rows and an inner loop for columns.</p></section>
        <section className="notes-part"><h2>Introduction to matrices</h2><p>A matrix is a rectangular arrangement of numbers. Its order is rows × columns.</p></section>
        <section className="notes-part"><h2>Sparse matrices</h2><p>A matrix is sparse when zeros outnumber non-zero entries. The sample below has 14 zeros and 6 non-zero entries. If both counts are equal, the matrix is not sparse.</p></section>
        <section className="notes-part"><h2>Advantages and applications</h2><p>A zero can represent a missing road connection or a product that a customer has never rated. When an algorithm can skip zeros, it may do less work. An ordinary array still allocates space for every entry.</p></section>
        <section className="notes-part"><h2>References and credits</h2><p><a href={reference}>GeeksforGeeks · Sparse matrix definition</a></p><p><strong>Team:</strong> <strong>{team.join(' · ')}</strong></p></section>
      </div>
      {programs.map(program=><div className="print-sheet notes-program" key={program.kind}>
        <section className="notes-part"><h2>{program.title}</h2><p>The website simulates execution. The source uses variable-length arrays{program.kind==='grid'?'.':' and the lab’s void main() signature.'} Compiler support varies.</p>
          <CopyProgram program={source(program)}/><pre className="notes-code"><code>{program.code}</code></pre>
        </section>
        <div className="notes-diagrams notes-io"><div><h3>Sample input</h3><pre className="notes-code">{program.example}</pre></div><div><h3>Sample output</h3><pre className="notes-code">{runProgram(program,program.example)}</pre></div></div>
      </div>)}
    </article>
  </main>;
}
