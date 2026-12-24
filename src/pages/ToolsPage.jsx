import React, { useState } from 'react';
import {
  Calculator,
  GraduationCap,
  Percent,
} from 'lucide-react';
import './ToolsPage.css';

const TOOL_TABS = [
  { id: 'age', label: 'Age Calculator', Icon: Calculator },
  { id: 'score', label: 'Score Calculator', Icon: Percent },
  { id: 'cgpa', label: 'CGPA Converter', Icon: GraduationCap },
];

function computeExactAge(dobStr, cutoffStr) {
  const dob = new Date(dobStr);
  const cutoff = new Date(cutoffStr);
  if (Number.isNaN(dob.getTime()) || Number.isNaN(cutoff.getTime()) || dob > cutoff) return null;
  let years = cutoff.getFullYear() - dob.getFullYear();
  let months = cutoff.getMonth() - dob.getMonth();
  let days = cutoff.getDate() - dob.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(cutoff.getFullYear(), cutoff.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

function AgeCalculatorTool() {
  const today = new Date().toISOString().slice(0, 10);
  const [dob, setDob] = useState('');
  const [cutoff, setCutoff] = useState(today);
  const [minAge, setMinAge] = useState('18');
  const [maxAge, setMaxAge] = useState('30');
  const [relaxation, setRelaxation] = useState('0');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleCalc = (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    if (!dob) return setError('Please enter your date of birth.');
    const age = computeExactAge(dob, cutoff);
    if (!age) return setError('Date of birth must be on or before the cutoff date.');
    const minN = Number(minAge) || 0;
    const maxN = (Number(maxAge) || 100) + (Number(relaxation) || 0);
    const totalAge = age.years + age.months / 12 + age.days / 365.25;
    setResult({ ...age, minN, maxEffective: maxN, eligible: age.years >= minN && totalAge <= maxN });
  };

  return (
    <form className="tp-card-body" onSubmit={handleCalc}>
      <div className="tp-grid-2">
        <div className="tp-field">
          <label htmlFor="age-dob">Date of Birth</label>
          <input id="age-dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
        </div>
        <div className="tp-field">
          <label htmlFor="age-cutoff">Cutoff Date (from Notification)</label>
          <input id="age-cutoff" type="date" value={cutoff} onChange={(e) => setCutoff(e.target.value)} />
        </div>
      </div>
      <div className="tp-grid-3">
        <div className="tp-field">
          <label htmlFor="age-min">Min Age (Years)</label>
          <input id="age-min" type="number" min="14" max="60" value={minAge} onChange={(e) => setMinAge(e.target.value)} />
        </div>
        <div className="tp-field">
          <label htmlFor="age-max">Max Age (General)</label>
          <input id="age-max" type="number" min="18" max="70" value={maxAge} onChange={(e) => setMaxAge(e.target.value)} />
        </div>
        <div className="tp-field">
          <label htmlFor="age-relax">Category Relaxation</label>
          <select id="age-relax" value={relaxation} onChange={(e) => setRelaxation(e.target.value)}>
            <option value="0">General / UR (+0 yrs)</option>
            <option value="3">OBC-NCL (+3 yrs)</option>
            <option value="5">SC / ST (+5 yrs)</option>
            <option value="10">PwBD General (+10 yrs)</option>
            <option value="13">PwBD OBC (+13 yrs)</option>
            <option value="15">PwBD SC/ST (+15 yrs)</option>
          </select>
        </div>
      </div>
      <div className="tp-actions">
        <button type="submit" className="tp-btn">Calculate Exact Age</button>
        <button type="button" className="tp-btn tp-btn-outline" onClick={() => { setDob(''); setResult(null); setError(''); }}>
          Reset
        </button>
      </div>
      {error && <div className="tp-result-box err">{error}</div>}
      {result && (
        <>
          <div className="tp-stats">
            <div className="tp-stat"><small>Years</small><strong>{result.years}</strong></div>
            <div className="tp-stat"><small>Months</small><strong>{result.months}</strong></div>
            <div className="tp-stat"><small>Days</small><strong>{result.days}</strong></div>
            <div className="tp-stat"><small>Max Allowed</small><strong>{result.maxEffective} yrs</strong></div>
          </div>
          <div className={`tp-result-box ${result.eligible ? 'ok' : 'err'}`}>
            {result.eligible
              ? `Eligible based on age range ${result.minN}–${result.maxEffective} years. Always confirm post-specific rules in the official PDF.`
              : `Outside age limit ${result.minN}–${result.maxEffective} years on ${cutoff}.`}
          </div>
        </>
      )}
    </form>
  );
}

function ScoreCalculatorTool() {
  const [totalQ, setTotalQ] = useState('100');
  const [marksPerQ, setMarksPerQ] = useState('2');
  const [penalty, setPenalty] = useState('0.25');
  const [correct, setCorrect] = useState('65');
  const [wrong, setWrong] = useState('15');

  const tq = Math.max(1, Number(totalQ) || 1);
  const mpq = Math.max(0.25, Number(marksPerQ) || 1);
  const penFrac = Math.max(0, Number(penalty) || 0);
  const c = Math.max(0, Number(correct) || 0);
  const w = Math.max(0, Number(wrong) || 0);
  const attempted = c + w;
  const maxMarks = tq * mpq;
  const rawMarks = c * mpq;
  const deduction = w * mpq * penFrac;
  const finalScore = rawMarks - deduction;
  const pct = maxMarks > 0 ? ((finalScore / maxMarks) * 100).toFixed(2) : '0.00';
  const acc = attempted > 0 ? ((c / attempted) * 100).toFixed(1) : '0.0';

  return (
    <div className="tp-card-body">
      <div className="tp-grid-3">
        <div className="tp-field"><label>Total Questions</label><input type="number" min="1" value={totalQ} onChange={(e) => setTotalQ(e.target.value)} /></div>
        <div className="tp-field"><label>Marks per Correct</label><input type="number" step="0.25" min="0.25" value={marksPerQ} onChange={(e) => setMarksPerQ(e.target.value)} /></div>
        <div className="tp-field">
          <label>Negative Marking</label>
          <select value={penalty} onChange={(e) => setPenalty(e.target.value)}>
            <option value="0">No Negative Marking (0)</option>
            <option value="0.25">1/4th Penalty (0.25)</option>
            <option value="0.3333">1/3rd Penalty (0.33)</option>
            <option value="0.5">1/2 Penalty (0.50)</option>
            <option value="1">Full Penalty (1.0)</option>
          </select>
        </div>
      </div>
      <div className="tp-grid-2">
        <div className="tp-field"><label>Correct Answers</label><input type="number" min="0" value={correct} onChange={(e) => setCorrect(e.target.value)} /></div>
        <div className="tp-field"><label>Wrong Answers</label><input type="number" min="0" value={wrong} onChange={(e) => setWrong(e.target.value)} /></div>
      </div>
      <div className="tp-stats">
        <div className="tp-stat"><small>Final Score</small><strong>{finalScore.toFixed(2)} / {maxMarks}</strong></div>
        <div className="tp-stat"><small>Percentage</small><strong>{pct}%</strong></div>
        <div className="tp-stat"><small>Accuracy</small><strong>{acc}%</strong></div>
        <div className="tp-stat"><small>Negative Deducted</small><strong>-{deduction.toFixed(2)}</strong></div>
      </div>
      {attempted > tq && (
        <div className="tp-result-box err">Note: Attempted ({attempted}) exceeds total questions ({tq}).</div>
      )}
    </div>
  );
}

function CgpaConverterTool() {
  const [multiplier, setMultiplier] = useState('9.5');
  const [cgpa, setCgpa] = useState('8.2');
  const [percentage, setPercentage] = useState('77.9');

  const handleCgpa = (val) => {
    setCgpa(val);
    const n = parseFloat(val);
    const m = parseFloat(multiplier) || 9.5;
    setPercentage(Number.isNaN(n) ? '' : Math.min(100, n * m).toFixed(2));
  };

  const handlePct = (val) => {
    setPercentage(val);
    const n = parseFloat(val);
    const m = parseFloat(multiplier) || 9.5;
    setCgpa(Number.isNaN(n) ? '' : (n / m).toFixed(2));
  };

  return (
    <div className="tp-card-body">
      <div className="tp-grid-3">
        <div className="tp-field">
          <label>Conversion Formula</label>
          <select
            value={multiplier}
            onChange={(e) => {
              const m = e.target.value;
              setMultiplier(m);
              const n = parseFloat(cgpa);
              if (!Number.isNaN(n)) setPercentage(Math.min(100, n * parseFloat(m)).toFixed(2));
            }}
          >
            <option value="9.5">CBSE / Most Boards (× 9.5)</option>
            <option value="10">AICTE / 10-Point Direct (× 10)</option>
            <option value="9.0">Engineering (× 9.0)</option>
          </select>
        </div>
        <div className="tp-field">
          <label>CGPA (out of 10)</label>
          <input type="number" step="0.01" min="0" max="10" value={cgpa} onChange={(e) => handleCgpa(e.target.value)} />
        </div>
        <div className="tp-field">
          <label>Percentage (%)</label>
          <input type="number" step="0.01" min="0" max="100" value={percentage} onChange={(e) => handlePct(e.target.value)} />
        </div>
      </div>
      <div className="tp-result-box ok">
        {cgpa || '0'} CGPA × {multiplier} = <strong>{percentage || '0'}%</strong> (Always verify your university&apos;s official conversion certificate.)
      </div>
    </div>
  );
}

export default function ToolsPage() {
  const [activeTool, setActiveTool] = useState('age');
  const activeMeta = TOOL_TABS.find((t) => t.id === activeTool) || TOOL_TABS[0];
  const ActiveIcon = activeMeta.Icon;

  return (
    <main id="free-tools" className="tp-root">
      <div className="tp-inner">
        <header className="tp-header">
          <h1>Free Tools</h1>
          <p>
            Essential government exam calculators — Age eligibility, Score with negative marking, and CGPA to Percentage.
          </p>
        </header>

        <nav className="tp-tabs" aria-label="Candidate Tools">
          {TOOL_TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`tp-tab ${activeTool === id ? 'active' : ''}`}
              onClick={() => setActiveTool(id)}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <section className="tp-card" aria-label={activeMeta.label}>
          <div className="tp-card-head">
            <h2>
              <ActiveIcon size={18} aria-hidden="true" />
              {activeMeta.label}
            </h2>
          </div>

          {activeTool === 'age' && <AgeCalculatorTool />}
          {activeTool === 'score' && <ScoreCalculatorTool />}
          {activeTool === 'cgpa' && <CgpaConverterTool />}
        </section>
      </div>
    </main>
  );
}
