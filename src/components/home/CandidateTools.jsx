import React, { useState } from 'react';
import { Calculator, Download, ImageDown } from 'lucide-react';
import './CandidateTools.css';

const PRESETS = {
  ssc_photo: { label: 'SSC / RRB Photo (200 × 230, ≤50 KB)', w: 200, h: 230, kb: 50 },
  upsc_photo: { label: 'UPSC Photo (350 × 450, ≤100 KB)', w: 350, h: 450, kb: 100 },
  signature: { label: 'Exam Signature (140 × 60, ≤20 KB)', w: 140, h: 60, kb: 20 },
  thumb: { label: 'Thumb Impression (240 × 240, ≤50 KB)', w: 240, h: 240, kb: 50 },
};

function computeExactAge(dobStr, cutoffStr) {
  const dob = new Date(dobStr);
  const cutoff = new Date(cutoffStr);
  if (Number.isNaN(dob.getTime()) || Number.isNaN(cutoff.getTime()) || dob > cutoff) {
    return null;
  }
  let years = cutoff.getFullYear() - dob.getFullYear();
  let months = cutoff.getMonth() - dob.getMonth();
  let days = cutoff.getDate() - dob.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(cutoff.getFullYear(), cutoff.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

export default function CandidateTools() {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [dob, setDob] = useState('');
  const [cutoff, setCutoff] = useState(todayIso);
  const [ageResult, setAgeResult] = useState(null);
  const [ageError, setAgeError] = useState('');

  const [presetKey, setPresetKey] = useState('ssc_photo');
  const [file, setFile] = useState(null);
  const [resizedUrl, setResizedUrl] = useState('');
  const [resizedInfo, setResizedInfo] = useState('');
  const [resizing, setResizing] = useState(false);

  const handleAgeCalc = (e) => {
    e.preventDefault();
    setAgeError('');
    setAgeResult(null);
    if (!dob) {
      setAgeError('Select your date of birth first.');
      return;
    }
    const res = computeExactAge(dob, cutoff);
    if (!res) {
      setAgeError('Date of birth must be before the cutoff date.');
      return;
    }
    setAgeResult(res);
  };

  const handleResize = () => {
    if (!file) return;
    setResizing(true);
    setResizedUrl('');
    setResizedInfo('');
    const preset = PRESETS[presetKey] || PRESETS.ssc_photo;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = preset.w;
        canvas.height = preset.h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, preset.w, preset.h);
        ctx.drawImage(img, 0, 0, preset.w, preset.h);

        let quality = 0.92;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        const targetBytes = preset.kb * 1024;
        const estBytes = (url) => Math.round(((url.split(',')[1] || '').length * 3) / 4);

        while (estBytes(dataUrl) > targetBytes && quality > 0.25) {
          quality -= 0.08;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        const finalKb = (estBytes(dataUrl) / 1024).toFixed(1);
        setResizedUrl(dataUrl);
        setResizedInfo(`Ready: ${preset.w}×${preset.h} px · ${finalKb} KB JPG`);
        setResizing(false);
      };
      img.onerror = () => {
        setResizedInfo('Could not read this image file.');
        setResizing(false);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  return (
    <section id="candidate-tools-sec" className="abc-sec" aria-labelledby="tools-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="tools-heading" className="abc-sec-title">Free Candidate Tools</h2>
        </div>
        <span style={{ fontSize: 12, color: '#cbd5e1' }}>100% private — runs in your browser</span>
      </div>

      <div className="abc-tools-grid">
        {/* Tool 1: Age Eligibility Calculator */}
        <form className="abc-tool-box" onSubmit={handleAgeCalc}>
          <div className="abc-tool-head">
            <Calculator size={18} aria-hidden="true" />
            <span>Age Eligibility Calculator</span>
          </div>
          <div className="abc-tool-row">
            <div className="abc-tool-field">
              <label htmlFor="tool-dob">Date of Birth</label>
              <input id="tool-dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
            </div>
            <div className="abc-tool-field">
              <label htmlFor="tool-cutoff">As On / Cutoff Date</label>
              <input id="tool-cutoff" type="date" value={cutoff} onChange={(e) => setCutoff(e.target.value)} />
            </div>
          </div>
          <button type="submit" className="abc-tool-btn">Calculate Exact Age</button>
          {ageError && <div className="abc-tool-note" style={{ color: '#b91c1c', fontWeight: 600 }}>{ageError}</div>}
          {ageResult && (
            <div className="abc-tool-result">
              Age on {cutoff}: {ageResult.years} Year{ageResult.years === 1 ? '' : 's'}, {ageResult.months} Month{ageResult.months === 1 ? '' : 's'}, {ageResult.days} Day{ageResult.days === 1 ? '' : 's'}
            </div>
          )}
        </form>

        {/* Tool 2: Exam Photo & Signature Resizer */}
        <div className="abc-tool-box">
          <div className="abc-tool-head">
            <ImageDown size={18} aria-hidden="true" />
            <span>Exam Photo &amp; Signature Resizer</span>
          </div>
          <div className="abc-tool-field">
            <label htmlFor="tool-preset">Exam Preset</label>
            <select id="tool-preset" value={presetKey} onChange={(e) => setPresetKey(e.target.value)}>
              {Object.entries(PRESETS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
          <div className="abc-tool-field">
            <label htmlFor="tool-file">Choose Image (JPG / PNG)</label>
            <input
              id="tool-file"
              type="file"
              accept="image/*"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setResizedUrl('');
                setResizedInfo('');
              }}
            />
          </div>
          <button
            type="button"
            className="abc-tool-btn"
            disabled={!file || resizing}
            onClick={handleResize}
          >
            {resizing ? 'Resizing...' : 'Resize & Compress to JPG'}
          </button>
          {resizedInfo && <div className="abc-tool-result">{resizedInfo}</div>}
          {resizedUrl && (
            <a
              href={resizedUrl}
              download={`alphabetacareers_${presetKey}.jpg`}
              className="abc-tool-btn"
              style={{ background: '#15803d' }}
            >
              <Download size={14} aria-hidden="true" />
              <span>Download Resized JPG</span>
            </a>
          )}
          <span className="abc-tool-note">Images are never uploaded to any server.</span>
        </div>
      </div>
    </section>
  );
}
