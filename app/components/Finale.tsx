import { college, team } from '../chapters';
import type { ChapterProps } from './Foundation';
import { StudyLinks } from './StudyLinks';

export function Conclusion({theory}:ChapterProps){
  return <div className="chapter-stack conclusion">
    {theory}
    <div className="closing-copy"><div><strong>{college}</strong><span>Team: {team.join(' · ')}</span><StudyLinks/></div></div>
  </div>;
}
