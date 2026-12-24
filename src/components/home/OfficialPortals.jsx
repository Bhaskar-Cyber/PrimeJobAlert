import React from 'react';
import { ExternalLink } from 'lucide-react';
import './OfficialPortals.css';

const PORTALS = [
  { name: 'SSC', domain: 'ssc.gov.in', url: 'https://ssc.gov.in' },
  { name: 'UPSC', domain: 'upsc.gov.in', url: 'https://upsc.gov.in' },
  { name: 'IBPS', domain: 'ibps.in', url: 'https://www.ibps.in' },
  { name: 'Indian Railways', domain: 'indianrailways.gov.in', url: 'https://indianrailways.gov.in' },
  { name: 'SBI Careers', domain: 'sbi.co.in', url: 'https://sbi.co.in/web/careers' },
  { name: 'RBI Opportunities', domain: 'opportunities.rbi.org.in', url: 'https://opportunities.rbi.org.in' },
  { name: 'NABARD Careers', domain: 'nabard.org', url: 'https://www.nabard.org' },
  { name: 'India Post GDS', domain: 'indiapostgdsonline.gov.in', url: 'https://indiapostgdsonline.gov.in' },
  { name: 'DRDO', domain: 'drdo.gov.in', url: 'https://www.drdo.gov.in' },
  { name: 'ISRO', domain: 'isro.gov.in', url: 'https://www.isro.gov.in/Careers.html' },
  { name: 'Join Indian Army', domain: 'joinindianarmy.nic.in', url: 'https://joinindianarmy.nic.in' },
  { name: 'Join Indian Navy', domain: 'joinindiannavy.gov.in', url: 'https://www.joinindiannavy.gov.in' },
  { name: 'AFCAT (Air Force)', domain: 'afcat.cdac.in', url: 'https://afcat.cdac.in' },
  { name: 'Employment News', domain: 'employmentnews.gov.in', url: 'https://employmentnews.gov.in' },
  { name: 'National Career Service', domain: 'ncs.gov.in', url: 'https://www.ncs.gov.in' },
  { name: 'NTA Exams', domain: 'nta.ac.in', url: 'https://www.nta.ac.in' },
];

export default function OfficialPortals() {
  return (
    <section className="abc-sec" aria-labelledby="op-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <h2 id="op-heading" className="abc-sec-title">Official Government Websites</h2>
        </div>
      </div>

      <div className="abc-op-grid">
        {PORTALS.map((portal) => (
          <a
            key={portal.domain}
            href={portal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="abc-op-card"
          >
            <span>
              {portal.name}
              <small>{portal.domain}</small>
            </span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
