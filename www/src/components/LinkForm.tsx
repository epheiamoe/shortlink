import React, { useState, useEffect } from 'react';
import type { LinkRule } from '~/types';

interface LinkFormProps {
  rule: LinkRule | null;
  onSubmit: (data: {
    type: 'exact' | 'namespace';
    source: string;
    target: string;
    status: 301 | 302;
  }) => void;
  onCancel: () => void;
  onGenerateCode: () => string;
}

export const LinkForm: React.FC<LinkFormProps> = ({ rule, onSubmit, onCancel, onGenerateCode }) => {
  const isEditing = !!rule;
  const [type, setType] = useState<'exact' | 'namespace'>(rule?.type ?? 'exact');
  const [source, setSource] = useState(rule?.source ?? '');
  const [target, setTarget] = useState(rule?.target ?? '');
  const [status, setStatus] = useState<301 | 302>(rule?.status ?? 302);
  const [sourceError, setSourceError] = useState<string | null>(null);

  useEffect(() => {
    if (rule) {
      setType(rule.type);
      setSource(rule.source);
      setTarget(rule.target);
      setStatus(rule.status);
    }
  }, [rule]);

  const validateSource = (value: string): boolean => {
    if (!value.startsWith('/')) {
      setSourceError('路径必须以 / 开头');
      return false;
    }
    if (type === 'namespace') {
      if (!value.endsWith('/*') && !value.endsWith('/**')) {
        setSourceError('命名空间必须以 /* 或 /** 结尾');
        return false;
      }
    } else {
      if (value.includes('*')) {
        setSourceError('短链接不能包含 *');
        return false;
      }
      if (!/^\/[^\s]+$/.test(value)) {
        setSourceError('短链接格式不正确');
        return false;
      }
    }
    setSourceError(null);
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateSource(source)) return;
    if (!target.trim()) return;
    onSubmit({ type, source, target: target.trim(), status });
  };

  const handleGenerate = () => {
    const code = onGenerateCode();
    setSource(`/${code}`);
    setSourceError(null);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'var(--overlay-bg)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? '编辑规则' : '新增规则'}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          backgroundColor: 'var(--bg-color)',
          borderRadius: '16px',
          border: '1px solid var(--divider-color)',
          padding: '2rem',
          width: '100%',
          maxWidth: 480,
          boxShadow: '0 0 10px var(--shadow-color), 0 2px 8px rgba(0,0,0,0.06)',
        }}
      >
        <h2
          style={{
            fontSize: '1.25rem',
            fontWeight: 700,
            color: 'var(--text-main)',
            marginBottom: '1.5rem',
          }}
        >
          {isEditing ? '编辑规则' : '新增规则'}
        </h2>

        {!isEditing && (
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>
              规则类型
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setType('exact')}
                aria-pressed={type === 'exact'}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  borderRadius: '8px',
                  border: `1.5px solid ${type === 'exact' ? 'var(--accent-pink)' : 'var(--divider-color)'}`,
                  backgroundColor: type === 'exact' ? 'var(--hover-bg)' : 'transparent',
                  color: type === 'exact' ? 'var(--accent-pink)' : 'var(--text-secondary)',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                短链接
              </button>
              <button
                type="button"
                onClick={() => setType('namespace')}
                aria-pressed={type === 'namespace'}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  borderRadius: '8px',
                  border: `1.5px solid ${type === 'namespace' ? 'var(--accent-pink)' : 'var(--divider-color)'}`,
                  backgroundColor: type === 'namespace' ? 'var(--hover-bg)' : 'transparent',
                  color: type === 'namespace' ? 'var(--accent-pink)' : 'var(--text-secondary)',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                命名空间
              </button>
            </div>
          </div>
        )}

        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label
              htmlFor="link-source"
              style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}
            >
              源路径
            </label>
            {type === 'exact' && !isEditing && (
              <button
                type="button"
                onClick={handleGenerate}
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--accent-pink)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                随机生成
              </button>
            )}
          </div>
          <input
            id="link-source"
            type="text"
            value={source}
            onChange={(e) => {
              setSource(e.target.value);
              if (sourceError) validateSource(e.target.value);
            }}
            onBlur={() => validateSource(source)}
            placeholder={type === 'namespace' ? '/blog/**' : '/abc'}
            style={{
              width: '100%',
              marginTop: '0.4rem',
              padding: '0.5rem 0.75rem',
              borderRadius: '8px',
              border: `1.5px solid ${sourceError ? 'var(--accent-pink)' : 'var(--divider-color)'}`,
              backgroundColor: 'transparent',
              color: 'var(--text-main)',
              fontSize: '0.95rem',
              outline: 'none',
            }}
            aria-invalid={!!sourceError}
            aria-describedby={sourceError ? 'source-error' : undefined}
          />
          {sourceError && (
            <div id="source-error" style={{ fontSize: '0.8rem', color: 'var(--accent-pink)', marginTop: '0.3rem' }}>
              {sourceError}
            </div>
          )}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label
            htmlFor="link-target"
            style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}
          >
            目标地址
          </label>
          <input
            id="link-target"
            type="text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder={type === 'namespace' ? 'https://example.com/posts/$1' : 'https://example.com'}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem',
              borderRadius: '8px',
              border: '1.5px solid var(--divider-color)',
              backgroundColor: 'transparent',
              color: 'var(--text-main)',
              fontSize: '0.95rem',
              outline: 'none',
            }}
          />
          {type === 'namespace' && (
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
              使用 $1 表示捕获的路径内容
            </p>
          )}
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>
            HTTP 状态码
          </label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {[302, 301].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setStatus(code as 301 | 302)}
                aria-pressed={status === code}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  borderRadius: '8px',
                  border: `1.5px solid ${status === code ? 'var(--accent-pink)' : 'var(--divider-color)'}`,
                  backgroundColor: status === code ? 'var(--hover-bg)' : 'transparent',
                  color: status === code ? 'var(--accent-pink)' : 'var(--text-secondary)',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {code}
                <span style={{ fontSize: '0.75rem', display: 'block', fontWeight: 400 }}>
                  {code === 301 ? '永久重定向' : '临时重定向'}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              padding: '0.5rem 1.2rem',
              borderRadius: '50px',
              border: '1.5px solid var(--divider-color)',
              backgroundColor: 'transparent',
              color: 'var(--text-secondary)',
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'background-color 0.2s ease',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--hover-bg)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
            }}
          >
            取消
          </button>
          <button
            type="submit"
            style={{
              padding: '0.5rem 1.2rem',
              borderRadius: '50px',
              border: 'none',
              backgroundColor: 'var(--accent-pink)',
              color: '#fff',
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(240, 98, 146, 0.25)',
              transition: 'background-color 0.2s ease, transform 0.2s ease',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              el.style.backgroundColor = 'var(--cta-hover-mix)';
              el.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              el.style.backgroundColor = 'var(--accent-pink)';
              el.style.transform = 'translateY(0)';
            }}
          >
            {isEditing ? '保存修改' : '创建'}
          </button>
        </div>
      </form>
    </div>
  );
};
