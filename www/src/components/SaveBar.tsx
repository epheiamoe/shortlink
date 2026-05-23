import React from 'react';

interface SaveBarProps {
  hasChanges: boolean;
  isSaving: boolean;
  message: string;
  onMessageChange: (msg: string) => void;
  onSave: () => void;
}

export const SaveBar: React.FC<SaveBarProps> = ({
  hasChanges,
  isSaving,
  message,
  onMessageChange,
  onSave,
}) => {
  if (!hasChanges) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'var(--nav-bg)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderTop: '1px solid var(--divider-color)',
        padding: '1rem',
        zIndex: 40,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          maxWidth: 760,
          width: '100%',
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <input
          type="text"
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
          placeholder="自定义提交信息（可选，最多200字符）"
          maxLength={200}
          style={{
            flex: 1,
            minWidth: 220,
            padding: '0.5rem 0.75rem',
            borderRadius: '8px',
            border: '1.5px solid var(--divider-color)',
            backgroundColor: 'transparent',
            color: 'var(--text-main)',
            fontSize: '0.9rem',
            outline: 'none',
          }}
        />
        <button
          onClick={onSave}
          disabled={isSaving}
          style={{
            padding: '0.5rem 1.6rem',
            borderRadius: '50px',
            border: 'none',
            backgroundColor: isSaving ? 'var(--text-muted)' : 'var(--accent-pink)',
            color: '#fff',
            fontSize: '0.875rem',
            fontWeight: 500,
            cursor: isSaving ? 'not-allowed' : 'pointer',
            boxShadow: '0 2px 8px rgba(240, 98, 146, 0.25)',
            transition: 'background-color 0.2s ease, transform 0.2s ease',
            opacity: isSaving ? 0.7 : 1,
          }}
          onMouseEnter={(e) => {
            if (isSaving) return;
            const el = e.currentTarget;
            el.style.backgroundColor = 'var(--cta-hover-mix)';
            el.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            if (isSaving) return;
            const el = e.currentTarget;
            el.style.backgroundColor = 'var(--accent-pink)';
            el.style.transform = 'translateY(0)';
          }}
        >
          {isSaving ? '保存中...' : '保存到 GitHub'}
        </button>
      </div>
    </div>
  );
};
