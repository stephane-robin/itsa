import { useGems } from '../context/GemsContext.jsx';
import { toDay, weekDays } from '../domain/gems.js';

const LABELS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

/** Les 7 jours de la semaine en cours : une flamme allumée par journée validée. */
export default function WeekFlames() {
  const { revisionDays } = useGems();
  const today = toDay();
  const done = new Set(revisionDays);
  const days = weekDays(today);
  const count = days.filter((d) => done.has(d)).length;

  return (
          

    <div className="week-flames" aria-label={`${count} von 7 Tagen diese Woche bestätigt`}>
      {days.map((day, i) => (
        <span key={day} className={`flame-day ${done.has(day) ? 'lit' : ''} ${day === today ? 'is-today' : ''}`}>
          <span className="flame" aria-hidden="true">🔥</span>
          <span className="flame-label">{LABELS[i]}</span>
        </span>
      ))}
    </div>
    
  );
}
