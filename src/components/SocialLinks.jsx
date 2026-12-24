import React from 'react';
import { BellRing } from 'lucide-react';
import { SOCIAL_PROFILE_URLS } from '../config/siteConfig.js';
import './SocialLinks.css';

export { SOCIAL_PROFILE_URLS };

function isSafeSocialUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const SOCIAL_CHANNELS = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    handle: 'Join Channel',
    href: SOCIAL_PROFILE_URLS.whatsapp,
    shareBase: (title, url) =>
      `https://api.whatsapp.com/send?text=${encodeURIComponent(`${title} — View details: ${url}`)}`,
    themeClass: 'pja-ch-whatsapp',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26C2.17 6.45 6.6 2.02 12.05 2.02a9.83 9.83 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.43 9.88-9.88 9.88M20.47 3.49A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.47-8.42Z" />
      </svg>
    ),
  },
  {
    id: 'telegram',
    label: 'Telegram',
    handle: 'Join Group',
    href: SOCIAL_PROFILE_URLS.telegram,
    shareBase: (title, url) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    themeClass: 'pja-ch-telegram',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
      </svg>
    ),
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: 'Subscribe',
    href: SOCIAL_PROFILE_URLS.youtube,
    themeClass: 'pja-ch-youtube',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.23 3.6-6.23 3.6Z" />
      </svg>
    ),
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: 'Follow',
    href: SOCIAL_PROFILE_URLS.instagram,
    themeClass: 'pja-ch-instagram',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85 0 3.2-.01 3.58-.07 4.85-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07-3.2 0-3.58-.01-4.85-.07-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.64-.07-4.85 0-3.2.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16Zm0-2.16C8.74 0 8.33.01 7.05.07 2.7.27.27 2.7.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0Zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84ZM12 16a4 4 0 1 1 4-4 4 4 0 0 1-4 4Zm6.41-11.85a1.44 1.44 0 1 0 1.44 1.44 1.44 1.44 0 0 0-1.44-1.44Z" />
      </svg>
    ),
  },
  {
    id: 'x',
    label: 'X (Twitter)',
    handle: 'Follow',
    href: SOCIAL_PROFILE_URLS.x,
    shareBase: (title, url) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
    themeClass: 'pja-ch-x',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.6l5.24 6.93 6.06-6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41Z" />
      </svg>
    ),
  },
  {
    id: 'facebook',
    label: 'Facebook',
    handle: 'Follow',
    href: SOCIAL_PROFILE_URLS.facebook,
    shareBase: (_title, url) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    themeClass: 'pja-ch-facebook',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07Z" />
      </svg>
    ),
  },
];

export default function SocialLinks({
  variant = 'section',
  title = 'Follow PrimeJobAlert on Social Media',
  subtitle = 'Get instant government job notifications, admit card alerts, results & official PDFs.',
  shareTitle = '',
}) {
  const currentUrl =
    typeof window !== 'undefined' ? window.location.href : 'https://primejobalert.com';

  const getLinkUrl = (channel) => {
    const candidate =
      shareTitle && channel.shareBase ? channel.shareBase(shareTitle, currentUrl) : channel.href;
    return isSafeSocialUrl(candidate) ? candidate : '';
  };

  const visibleChannels = SOCIAL_CHANNELS.filter((channel) => isSafeSocialUrl(channel.href));

  if (visibleChannels.length === 0) return null;

  if (variant === 'compact') {
    return (
      <div className="pja-social-compact-row" aria-label="Social Media Links">
        {visibleChannels.map((channel) => (
          <a
            key={channel.id}
            href={channel.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={channel.label}
            title={channel.label}
            className={`pja-social-circle ${channel.themeClass}`}
          >
            {channel.icon}
          </a>
        ))}
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className="pja-social-card-wrap">
        <span className="pja-social-card-label">
          <BellRing size={14} color="#0b2a66" aria-hidden="true" />
          {shareTitle ? 'Share & Follow for Instant Job Alerts' : 'Connect With Us'}
        </span>
        <div className="pja-social-grid">
          {visibleChannels.map((channel) => (
            <a
              key={channel.id}
              href={getLinkUrl(channel)}
              target="_blank"
              rel="noopener noreferrer"
              className={`pja-social-pill ${channel.themeClass}`}
            >
              <span className="pja-social-icon-tile">{channel.icon}</span>
              <span className="pja-social-pill-text">
                <span className="pja-social-pill-label">{channel.label}</span>
                <span className="pja-social-pill-handle">{channel.handle}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Follow PrimeJobAlert on Social Media"
      className="pja-social-section"
    >
      <div className="pja-social-head">
        <span aria-hidden="true" className="pja-social-bell">
          <BellRing size={20} strokeWidth={2.2} />
        </span>
        <div style={{ minWidth: 0 }}>
          <h2 className="pja-social-title">{title}</h2>
          <p className="pja-social-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="pja-social-grid">
        {visibleChannels.map((channel) => (
          <a
            key={channel.id}
            href={channel.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`pja-social-pill ${channel.themeClass}`}
          >
            <span className="pja-social-icon-tile">{channel.icon}</span>
            <span className="pja-social-pill-text">
              <span className="pja-social-pill-label">{channel.label}</span>
              <span className="pja-social-pill-handle">{channel.handle}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
