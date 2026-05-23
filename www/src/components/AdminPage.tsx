import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '~/hooks/useAuth';
import type { LinkRule } from '~/types';
import { parseRedirects } from '~/lib/redirects-parser';
import { generateUniqueCode } from '~/lib/random-code';
import { detectConflicts, detectConcurrencyConflicts, type ConflictReport } from '~/lib/conflict-detector';
import { LinkList } from './LinkList';
import { LinkForm } from './LinkForm';
import { SaveBar } from './SaveBar';

export const AdminPage: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  const [rules, setRules] = useState<LinkRule[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingRule, setEditingRule] = useState<LinkRule | null>(null);
  const [saveMessage, setSaveMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [conflicts, setConflicts] = useState<ConflictReport | null>(null);

  const fetchLinks = useCallback(async () => {
    setIsFetching(true);
    setError(null);
    try {
      const res = await fetch('/api/links', { credentials: 'include' });
      if (!res.ok) throw new Error('获取链接失败');
      const data = (await res.json()) as {
        data: { content: string; sha: string };
      };
      const parsed = parseRedirects(data.data.content);
      setRules(parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误');
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/');
      return;
    }
    if (isAuthenticated) {
      fetchLinks();
    }
  }, [isAuthenticated, isLoading, navigate, fetchLinks]);

  const hasChanges = useMemo(() => {
    return rules.some((r) => r.isNew || r.isModified || r.isDeleted);
  }, [rules]);

  const activeRules = useMemo(() => rules.filter((r) => !r.isDeleted), [rules]);

  const handleAdd = useCallback(
    (data: { type: 'exact' | 'namespace'; source: string; target: string; status: 301 | 302 }) => {
      const newRule: LinkRule =
        data.type === 'exact'
          ? {
              id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
              type: 'exact',
              source: data.source,
              target: data.target,
              status: data.status,
              isNew: true,
              originalSource: data.source,
            }
          : {
              id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
              type: 'namespace',
              source: data.source,
              target: data.target,
              status: data.status,
              isNew: true,
              originalSource: data.source,
            };

      setRules((prev) => [...prev, newRule]);
      setShowForm(false);
      setEditingRule(null);
    },
    []
  );

  const handleEdit = useCallback(
    (id: string, data: { source: string; target: string; status: 301 | 302 }) => {
      setRules((prev) =>
        prev.map((r) => {
          if (r.id !== id) return r;
          const isModified =
            r.isNew ||
            r.source !== data.source ||
            r.target !== data.target ||
            r.status !== data.status;
          return {
            ...r,
            source: data.source,
            target: data.target,
            status: data.status,
            isModified: isModified ? true : r.isModified,
          };
        })
      );
      setShowForm(false);
      setEditingRule(null);
    },
    []
  );

  const handleDelete = useCallback((id: string) => {
    setRules((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        if (r.isNew) {
          // Truly remove newly added rules that haven't been saved
          return { ...r, isDeleted: true };
        }
        return { ...r, isDeleted: true };
      })
    );
  }, []);

  // [Debt: i18n] Undo delete functionality is reserved for future use.

  const checkConflicts = useCallback((): boolean => {
    const report = detectConflicts(rules);
    setConflicts(report);
    const hasConflict =
      report.duplicates.size > 0 ||
      report.namespaceConflicts.length > 0 ||
      report.exactConflicts.length > 0;
    return hasConflict;
  }, [rules]);

  const handleSave = useCallback(async () => {
    if (checkConflicts()) return;

    setIsSaving(true);
    setError(null);
    try {
      // Re-fetch latest remote content to detect concurrency conflicts
      const latestRes = await fetch('/api/links', { credentials: 'include' });
      if (!latestRes.ok) throw new Error('无法获取最新远程内容');
      const latestData = (await latestRes.json()) as {
        data: { content: string; sha: string };
      };
      const latestRules = parseRedirects(latestData.data.content);

      // Detect concurrency conflicts
      const concurrencyConflicts = detectConcurrencyConflicts(rules, latestRules);
      if (concurrencyConflicts.length > 0) {
        const sources = concurrencyConflicts.map((c) => c.rule.source).join(', ');
        throw new Error(`并发冲突：以下规则在远程已被修改或删除，请刷新后重试: ${sources}`);
      }

      // Build commit message summary if none provided
      let commitMsg = saveMessage;
      if (!commitMsg) {
        const parts: string[] = [];
        const added = rules.filter((r) => r.isNew && !r.isDeleted);
        const modified = rules.filter((r) => r.isModified && !r.isNew && !r.isDeleted);
        const deleted = rules.filter((r) => r.isDeleted && !r.isNew);
        if (added.length > 0) parts.push(`新增短链接 ${added.map((r) => r.source).join(', ')}`);
        if (modified.length > 0) parts.push(`修改 ${modified.map((r) => r.source).join(', ')}`);
        if (deleted.length > 0) parts.push(`删除 ${deleted.map((r) => r.source).join(', ')}`);
        commitMsg = parts.join('; ') || '更新短链接规则';
      }

      const res = await fetch('/api/save', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          changes: {
            added: rules.filter((r) => r.isNew && !r.isDeleted),
            modified: rules.filter((r) => r.isModified && !r.isNew && !r.isDeleted),
            deleted: rules.filter((r) => r.isDeleted && !r.isNew).map((r) => r.source),
          },
          message: commitMsg,
        }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || `保存失败: ${res.status}`);
      }

      // Refresh state after successful save
      await fetchLinks();
      setSaveMessage('');
      setConflicts(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败');
    } finally {
      setIsSaving(false);
    }
  }, [rules, saveMessage, checkConflicts, fetchLinks]);

  const handleGenerateCode = useCallback(() => {
    const existingSources = rules.filter((r) => !r.isDeleted).map((r) => r.source);
    return generateUniqueCode(existingSources);
  }, [rules]);

  if (isLoading) {
    return (
      <div className="container" style={{ paddingTop: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        加载中...
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)' }}>短链接管理</h1>
        <button
          onClick={() => {
            setEditingRule(null);
            setShowForm(true);
          }}
          style={{
            fontSize: '0.875rem',
            fontWeight: 500,
            padding: '0.5rem 1.2rem',
            borderRadius: '50px',
            backgroundColor: 'var(--accent-pink)',
            color: '#fff',
            border: 'none',
            boxShadow: '0 2px 8px rgba(240, 98, 146, 0.25)',
            transition: 'background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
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
          新增规则
        </button>
      </div>

      {error && (
        <div
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            backgroundColor: 'rgba(240, 98, 146, 0.1)',
            color: 'var(--accent-pink)',
            marginBottom: '1rem',
            fontSize: '0.9rem',
          }}
          role="alert"
        >
          {error}
        </div>
      )}

      {conflicts && (
        <ConflictPanel report={conflicts} onClose={() => setConflicts(null)} />
      )}

      {isFetching ? (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>加载中...</p>
      ) : (
        <LinkList
          rules={activeRules}
          onEdit={(rule) => {
            setEditingRule(rule);
            setShowForm(true);
          }}
          onDelete={handleDelete}
        />
      )}

      {showForm && (
        <LinkForm
          rule={editingRule}
          onSubmit={editingRule ? (data) => handleEdit(editingRule.id, data) : handleAdd}
          onCancel={() => {
            setShowForm(false);
            setEditingRule(null);
          }}
          onGenerateCode={handleGenerateCode}
        />
      )}

      <SaveBar
        hasChanges={hasChanges}
        isSaving={isSaving}
        message={saveMessage}
        onMessageChange={setSaveMessage}
        onSave={handleSave}
      />
    </div>
  );
};

const ConflictPanel: React.FC<{ report: ConflictReport; onClose: () => void }> = ({ report, onClose }) => {
  return (
    <div
      style={{
        padding: '1rem',
        borderRadius: '8px',
        backgroundColor: 'rgba(240, 98, 146, 0.08)',
        border: '1.5px solid var(--accent-pink)',
        marginBottom: '1rem',
      }}
      role="alert"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <strong style={{ color: 'var(--accent-pink)' }}>检测到冲突，请解决后再保存</strong>
        <button
          onClick={onClose}
          aria-label="关闭冲突提示"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            fontSize: '1.2rem',
            cursor: 'pointer',
          }}
        >
          ×
        </button>
      </div>
      {[...report.duplicates.entries()].map(([source, items]) => (
        <div key={source} style={{ fontSize: '0.85rem', color: 'var(--text-body)', marginBottom: '0.25rem' }}>
          重复短码: {source} (共 {items.length} 条)
        </div>
      ))}
      {report.namespaceConflicts.map((c, i) => (
        <div key={`ns-${i}`} style={{ fontSize: '0.85rem', color: 'var(--text-body)', marginBottom: '0.25rem' }}>
          命名空间冲突: {c.rule.source} 与 {c.namespace.source} 重叠
        </div>
      ))}
      {report.exactConflicts.map((c, i) => (
        <div key={`ex-${i}`} style={{ fontSize: '0.85rem', color: 'var(--text-body)', marginBottom: '0.25rem' }}>
          命名空间 {c.rule.source} 与短链接 {c.exacts.map((e) => e.source).join(', ')} 重叠
        </div>
      ))}
    </div>
  );
};
