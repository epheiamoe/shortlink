import React from 'react';
import type { LinkRule } from '~/types';

interface LinkListProps {
  rules: LinkRule[];
  onEdit: (rule: LinkRule) => void;
  onDelete: (id: string) => void;
}

export const LinkList: React.FC<LinkListProps> = ({ rules, onEdit, onDelete }) => {
  if (rules.length === 0) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '3rem 1rem',
          color: 'var(--text-muted)',
          border: '1.5px dashed var(--divider-color)',
          borderRadius: '16px',
        }}
      >
        <p style={{ fontSize: '0.95rem' }}>暂无短链接规则</p>
        <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>点击上方「新增规则」开始创建</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {rules.map((rule) => (
        <LinkItem
          key={rule.id}
          rule={rule}
          onEdit={() => onEdit(rule)}
          onDelete={() => onDelete(rule.id)}
        />
      ))}
    </div>
  );
};

const LinkItem: React.FC<{
  rule: LinkRule;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ rule, onEdit, onDelete }) => {
  const isNew = rule.isNew;
  const isModified = rule.isModified && !rule.isNew;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.85rem 1rem',
        borderRadius: '10px',
        border: '1px solid var(--divider-color)',
        backgroundColor: 'var(--nav-bg)',
        backdropFilter: 'blur(10px)',
        gap: '1rem',
        flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: 200 }}>
        <span
          style={{
            fontSize: '0.7rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            padding: '0.15rem 0.4rem',
            borderRadius: '4px',
            backgroundColor: rule.type === 'namespace' ? 'var(--soft-pink)' : 'var(--hover-bg)',
            color: 'var(--text-secondary)',
            whiteSpace: 'nowrap',
          }}
        >
          {rule.type === 'namespace' ? '命名空间' : '短链接'}
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span
              style={{
                fontWeight: 600,
                fontSize: '0.95rem',
                color: 'var(--text-main)',
                wordBreak: 'break-all',
              }}
            >
              {rule.source}
            </span>
            {(isNew || isModified) && (
              <span
                style={{
                  fontSize: '0.65rem',
                  fontWeight: 600,
                  padding: '0.1rem 0.35rem',
                  borderRadius: '4px',
                  backgroundColor: 'var(--accent-pink)',
                  color: '#fff',
                  whiteSpace: 'nowrap',
                }}
              >
                {isNew ? '新增' : '修改'}
              </span>
            )}
          </div>
          <div
            style={{
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
              marginTop: '0.15rem',
              wordBreak: 'break-all',
            }}
          >
            → {rule.target}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
            HTTP {rule.status}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
        <button
          onClick={onEdit}
          aria-label={`编辑 ${rule.source}`}
          style={{
            fontSize: '0.8rem',
            padding: '0.35rem 0.7rem',
            borderRadius: '6px',
            border: '1.5px solid var(--divider-color)',
            backgroundColor: 'transparent',
            color: 'var(--text-secondary)',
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
          编辑
        </button>
        <button
          onClick={onDelete}
          aria-label={`删除 ${rule.source}`}
          style={{
            fontSize: '0.8rem',
            padding: '0.35rem 0.7rem',
            borderRadius: '6px',
            border: '1.5px solid var(--accent-pink)',
            backgroundColor: 'transparent',
            color: 'var(--accent-pink)',
            cursor: 'pointer',
            transition: 'background-color 0.2s ease',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(240, 98, 146, 0.1)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
          }}
        >
          删除
        </button>
      </div>
    </div>
  );
};
