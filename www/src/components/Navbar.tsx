import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '~/hooks/useAuth';
import { useThemeContext } from './ThemeProvider';
import { CONFIG } from '~/lib/config';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, setTheme } = useThemeContext();
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backgroundColor: 'var(--nav-bg)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: '1px solid var(--divider-color)',
        boxShadow: '0 1px 2px var(--shadow-color)',
      }}
      aria-label="主导航"
    >
      <div
        style={{
          maxWidth: 1400,
          margin: '0 auto',
          padding: '0.75rem 3rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 700,
            fontSize: '1.1rem',
            color: 'var(--text-main)',
            textDecoration: 'none',
          }}
        >
          <img src={CONFIG.brand.logoUrl} alt="" width={28} height={28} aria-hidden="true" />
          {CONFIG.brand.name}
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {isAdmin && (
            <Link
              to="/"
              style={{
                fontSize: '0.9rem',
                color: 'var(--text-secondary)',
                padding: '0.5rem 1rem',
                borderRadius: '7px',
                transition: 'background-color 0.2s ease',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--hover-bg-mix)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
              }}
            >
              返回首页
            </Link>
          )}

          {!isAdmin && isAuthenticated && (
            <Link
              to="/admin"
              style={{
                fontSize: '0.9rem',
                color: 'var(--text-secondary)',
                padding: '0.5rem 1rem',
                borderRadius: '7px',
                transition: 'background-color 0.2s ease',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--hover-bg-mix)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
              }}
            >
              管理控制台
            </Link>
          )}

          <div style={{ display: 'flex', gap: '0.25rem' }} role="radiogroup" aria-label="主题切换">
            {(['light', 'dark', 'contrast'] as const).map((t) => (
              <button
                key={t}
                role="radio"
                aria-checked={theme === t}
                aria-label={t === 'light' ? '浅色主题' : t === 'dark' ? '深色主题' : '高对比度主题'}
                onClick={() => setTheme(t)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: theme === t ? 'var(--primary-pink)' : 'transparent',
                  color: theme === t ? '#fff' : 'var(--text-secondary)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'background-color 0.2s ease, color 0.2s ease',
                }}
              >
                {t === 'light' ? 'L' : t === 'dark' ? 'D' : 'C'}
              </button>
            ))}
          </div>

          {isAuthenticated && user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <img
                src={user.avatar_url}
                alt={`${user.login} 的头像`}
                width={28}
                height={28}
                style={{ borderRadius: '50%' }}
              />
              <button
                onClick={logout}
                style={{
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  padding: '0.4rem 0.9rem',
                  borderRadius: '50px',
                  border: '1.5px solid var(--primary-pink)',
                  color: 'var(--primary-pink)',
                  backgroundColor: 'transparent',
                  transition: 'background-color 0.2s ease, color 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget;
                  el.style.backgroundColor = 'var(--hover-bg)';
                  el.style.color = 'var(--accent-pink)';
                  el.style.borderColor = 'var(--accent-pink)';
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget;
                  el.style.backgroundColor = 'transparent';
                  el.style.color = 'var(--primary-pink)';
                  el.style.borderColor = 'var(--primary-pink)';
                }}
              >
                退出登录
              </button>
            </div>
          ) : (
            <a
              href="/api/auth/login"
              style={{
                fontSize: '0.875rem',
                fontWeight: 500,
                padding: '0.4rem 1.2rem',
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
      </div>
    </nav>
  );
};
