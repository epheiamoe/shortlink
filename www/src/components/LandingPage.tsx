import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '~/hooks/useAuth';
import { CONFIG } from '~/lib/config';

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="container" style={{ textAlign: 'center', paddingTop: '4rem', paddingBottom: '4rem' }}>
      <img
        src={CONFIG.brand.logoUrl}
        alt=""
        width={80}
        height={80}
        aria-hidden="true"
        style={{ marginBottom: '1.5rem' }}
      />
      <h1
        style={{
          fontSize: '2rem',
          fontWeight: 700,
          color: 'var(--text-main)',
          letterSpacing: '-0.02em',
          marginBottom: '0.75rem',
        }}
      >
        {CONFIG.brand.name}
      </h1>
      <p
        style={{
          fontSize: '1rem',
          fontWeight: 400,
          color: 'var(--text-secondary)',
          marginBottom: '2.5rem',
        }}
      >
        {CONFIG.brand.tagline}
      </p>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        {isAuthenticated ? (
          <Link
            to="/admin"
            style={{
              fontSize: '0.875rem',
              fontWeight: 500,
              padding: '0.5rem 1.6rem',
              borderRadius: '50px',
              backgroundColor: 'var(--accent-pink)',
              color: '#fff',
              boxShadow: '0 2px 8px rgba(240, 98, 146, 0.25)',
              transition: 'background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
              textDecoration: 'none',
              display: 'inline-block',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              el.style.backgroundColor = 'var(--cta-hover-mix)';
              el.style.transform = 'translateY(-1px)';
              el.style.boxShadow = '0 4px 12px rgba(240, 98, 146, 0.4)';
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              el.style.backgroundColor = 'var(--accent-pink)';
              el.style.transform = 'translateY(0)';
              el.style.boxShadow = '0 2px 8px rgba(240, 98, 146, 0.25)';
            }}
          >
            进入管理控制台
          </Link>
        ) : (
          <a
            href="/api/auth/login"
            style={{
              fontSize: '0.875rem',
              fontWeight: 500,
              padding: '0.5rem 1.6rem',
              borderRadius: '50px',
              backgroundColor: 'var(--accent-pink)',
              color: '#fff',
              boxShadow: '0 2px 8px rgba(240, 98, 146, 0.25)',
              transition: 'background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
              textDecoration: 'none',
              display: 'inline-block',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              el.style.backgroundColor = 'var(--cta-hover-mix)';
              el.style.transform = 'translateY(-1px)';
              el.style.boxShadow = '0 4px 12px rgba(240, 98, 146, 0.4)';
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              el.style.backgroundColor = 'var(--accent-pink)';
              el.style.transform = 'translateY(0)';
              el.style.boxShadow = '0 2px 8px rgba(240, 98, 146, 0.25)';
            }}
          >
            使用 GitHub 登录
          </a>
        )}
      </div>

      <div
        style={{
          marginTop: '4rem',
          paddingTop: '2rem',
          borderTop: '1px solid var(--divider-color)',
          color: 'var(--text-muted)',
          fontSize: '0.85rem',
        }}
      >
        <p>
          开源短链接服务 ·{' '}
          <a href={`https://${CONFIG.deployment.shortDomain}`}>{CONFIG.deployment.shortDomain}</a>
        </p>
      </div>
    </div>
  );
};
