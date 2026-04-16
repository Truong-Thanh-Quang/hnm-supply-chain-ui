// MultiSelect — dropdown with checkbox list for multi-value filter selections

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';

export interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultiSelectProps {
  label: string;
  options: MultiSelectOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  minWidth?: number;
  placeholder?: string;
}

export function MultiSelect({
  label,
  options,
  selected,
  onChange,
  minWidth = 180,
  placeholder,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const clear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([]);
  };

  const displayText =
    selected.length === 0
      ? placeholder ?? `Tất cả ${label}`
      : selected.length === 1
      ? (options.find((o) => o.value === selected[0])?.label ?? selected[0])
      : `${label}: ${selected.length} chọn`;

  return (
    <div ref={containerRef} style={{ position: 'relative', minWidth }}>
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          width: '100%',
          height: 36,
          padding: '0 10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          fontSize: 13,
          borderRadius: '6px 6px 0 0',
          border: 'none',
          borderBottom: open ? `2px solid var(--primary)` : `1px solid var(--outline-variant)`,
          outline: 'none',
          background: 'var(--surface-container-highest)',
          color: selected.length > 0 ? 'var(--on-surface)' : 'var(--on-surface-muted)',
          fontFamily: 'var(--font-body)',
          cursor: 'pointer',
          paddingBottom: open ? 0 : undefined,
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {displayText}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
          {selected.length > 0 && (
            <span
              onClick={clear}
              style={{
                display: 'flex',
                alignItems: 'center',
                color: 'var(--on-surface-muted)',
                cursor: 'pointer',
                padding: 2,
                borderRadius: 3,
              }}
            >
              <X style={{ width: 12, height: 12 }} />
            </span>
          )}
          <ChevronDown
            style={{
              width: 14,
              height: 14,
              color: 'var(--on-surface-muted)',
              transform: open ? 'rotate(180deg)' : undefined,
              transition: 'transform 150ms',
            }}
          />
        </span>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            zIndex: 50,
            minWidth: '100%',
            maxHeight: 280,
            overflowY: 'auto',
            background: 'var(--surface-bright)',
            borderRadius: '0 0 8px 8px',
            boxShadow: 'var(--shadow-cloud)',
            border: `1px solid var(--outline-variant)`,
            borderTop: 'none',
          }}
        >
          {options.length === 0 && (
            <div
              style={{
                padding: '8px 12px',
                fontSize: 13,
                color: 'var(--on-surface-muted)',
                fontFamily: 'var(--font-body)',
              }}
            >
              Không có lựa chọn
            </div>
          )}
          {options.map((opt) => {
            const checked = selected.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggle(opt.value)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 12px',
                  fontSize: 13,
                  fontFamily: 'var(--font-body)',
                  color: 'var(--on-surface)',
                  background: checked ? 'var(--primary-container)' : 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 100ms',
                }}
                onMouseEnter={(e) => {
                  if (!checked) e.currentTarget.style.background = 'var(--surface-container-high)';
                }}
                onMouseLeave={(e) => {
                  if (!checked) e.currentTarget.style.background = 'transparent';
                }}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 3,
                    border: checked ? 'none' : `1.5px solid var(--outline-variant)`,
                    background: checked ? 'var(--primary)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {checked && <Check style={{ width: 11, height: 11, color: 'var(--on-primary)' }} />}
                </span>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
