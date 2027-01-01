import React from 'react';
import { ColorTheme } from '../types';
import { C_BASE_LIGHT, THEMES, TeamColorConfig } from '../theme';

export interface ThemeContextType {
  isDark: boolean;
  toggleDark: () => void;
  theme: ColorTheme;
  setTheme: (t: ColorTheme) => void;
  cBase: typeof C_BASE_LIGHT;
  curTheme: { label: string; teamA: TeamColorConfig; teamB: TeamColorConfig };
}

export const ThemeContext = React.createContext<ThemeContextType>({
  isDark: false,
  toggleDark: () => {},
  theme: 'coral',
  setTheme: () => {},
  cBase: C_BASE_LIGHT,
  curTheme: THEMES.coral,
});

export const useThemeContext = () => React.useContext(ThemeContext);

export const S = (extra: React.CSSProperties = {}): React.CSSProperties => ({
  borderRadius: '16px',
  cursor: 'pointer',
  transition: 'all .18s ease',
  fontFamily: 'inherit',
  fontWeight: 600,
  ...extra,
});

export function Btn({
  children,
  onClick,
  disabled,
  variant = 'primary',
  size = 'md',
  style,
  id,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'teamA' | 'teamB' | 'ghost' | 'soft' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  style?: React.CSSProperties;
  id?: string;
}) {
  const { cBase, curTheme } = useThemeContext();
  const v: Record<string, React.CSSProperties> = {
    primary: { background: curTheme.teamA.primary, color: '#fff' },
    teamA: { background: curTheme.teamA.primary, color: '#fff' },
    teamB: { background: curTheme.teamB.primary, color: '#fff' },
    ghost: { background: 'transparent', color: cBase.text, border: `1.5px solid ${cBase.softBorder}` },
    soft: { background: cBase.softBg, color: cBase.text },
    danger: { background: cBase.danger, color: '#fff' },
  };
  const sz = {
    sm: { padding: '8px 14px', fontSize: '13px' },
    md: { padding: '12px 20px', fontSize: '15px' },
    lg: { padding: '16px 28px', fontSize: '17px' },
  };
  return (
    <button
      id={id}
      onClick={onClick}
      disabled={disabled}
      style={S({
        border: 'none',
        opacity: disabled ? 0.5 : 1,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        ...v[variant],
        ...sz[size],
        ...style,
      })}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  style,
  id,
  className,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
  id?: string;
  className?: string;
  key?: React.Key;
}) {
  const { cBase, isDark } = useThemeContext();
  return (
    <div
      id={id}
      className={className}
      style={{
        background: cBase.card,
        borderRadius: '20px',
        boxShadow: cBase.shadow,
        padding: '20px',
        border: isDark ? `1px solid ${cBase.border}` : 'none',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Input({
  value,
  onChange,
  onFocus,
  placeholder,
  style,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  onFocus?: () => void;
  placeholder?: string;
  style?: React.CSSProperties;
  id?: string;
}) {
  const { cBase, curTheme } = useThemeContext();
  return (
    <input
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: '100%',
        padding: '12px 16px',
        borderRadius: '14px',
        border: `1.5px solid ${cBase.softBorder}`,
        background: cBase.inputBg,
        fontSize: '15px',
        fontFamily: 'inherit',
        color: cBase.text,
        outline: 'none',
        boxSizing: 'border-box',
        transition: 'border-color 0.15s ease',
        ...style,
      }}
      onFocus={(e) => {
        e.target.style.borderColor = curTheme.teamA.primary;
        onFocus?.();
      }}
      onBlur={(e) => (e.target.style.borderColor = cBase.softBorder)}
    />
  );
}

export function Toggle({ on, onClick, label, desc }: { on: boolean; onClick: () => void; label: string; desc?: string }) {
  const { cBase, isDark } = useThemeContext();
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0' }}>
      <div>
        <div style={{ fontWeight: 600, fontSize: '15px', color: cBase.text }}>{label}</div>
        {desc && <div style={{ fontSize: '13px', color: cBase.sub, marginTop: '2px' }}>{desc}</div>}
      </div>
      <div
        role="switch"
        aria-checked={on}
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        }}
        style={{
          width: '48px',
          height: '28px',
          borderRadius: '14px',
          background: on ? '#36A76A' : isDark ? '#2A374A' : '#D9D5CC',
          cursor: 'pointer',
          transition: 'background .2s',
          position: 'relative',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '3px',
            left: on ? '23px' : '3px',
            width: '22px',
            height: '22px',
            borderRadius: '50%',
            background: '#fff',
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            transition: 'left .2s',
          }}
        />
      </div>
    </div>
  );
}

export function SecTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  const { cBase } = useThemeContext();
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
      <h2 style={{ fontSize: '17px', fontWeight: 700, margin: 0, color: cBase.text }}>{children}</h2>
      {action}
    </div>
  );
}

export function PillBtn({
  active,
  onClick,
  children,
  activeColor,
  id,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  activeColor?: string;
  id?: string;
  key?: React.Key;
}) {
  const { cBase, curTheme } = useThemeContext();
  const ac = activeColor || curTheme.teamA.primary;
  return (
    <button
      id={id}
      onClick={onClick}
      style={S({
        flex: 1,
        padding: '14px',
        borderRadius: '14px',
        border: `2px solid ${active ? ac : cBase.softBorder}`,
        background: active ? ac : cBase.inputBg,
        color: active ? '#fff' : cBase.text,
        fontWeight: 600,
        fontSize: '15px',
      })}
    >
      {children}
    </button>
  );
}
