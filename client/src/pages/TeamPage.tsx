import { useEffect, useState } from 'react';
import { BeyondCode } from '../components/team/BeyondCode';
import { Journey } from '../components/team/Journey';
import { TeamFinale } from '../components/team/TeamFinale';
import { TeamHero } from '../components/team/TeamHero';
import { TeamShowcase } from '../components/team/TeamShowcase';
import { WhatWeBuilt } from '../components/team/WhatWeBuilt';
import '../components/team/team.css';

const FOREST = '#101c15';
const GREEN = '#193426';
const SAGE = '#d1d8c5';

export default function TeamPage() {
  const [active, setActive] = useState(0);

  // The page ends in Deep Forest. Behind the (untouched) footer, the page background turns into a
  // soft sage horizon, so the footer's black dunes read as a silhouette against it.
  useEffect(() => {
    const footer = document.querySelector('footer');
    const body = footer?.parentElement;
    if (!footer || !body) return undefined;
    const previous = body.style.background;
    function paint() {
      if (!body || !footer) return;
      const top = footer.getBoundingClientRect().top - body.getBoundingClientRect().top;
      body.style.background = `linear-gradient(180deg, ${FOREST} ${top - 80}px, ${GREEN} ${top + 110}px, ${SAGE} ${top + 250}px, ${SAGE} 100%)`;
    }
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(body);
    return () => {
      observer.disconnect();
      body.style.background = previous;
    };
  }, []);

  return (
    <div className="team-page">
      <TeamHero />
      <TeamShowcase active={active} onChange={setActive} />
      <BeyondCode />
      <WhatWeBuilt />
      <Journey />
      <TeamFinale />
    </div>
  );
}
