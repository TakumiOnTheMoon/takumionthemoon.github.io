'use client';

import { useEffect, useRef, useState } from 'react';
import { GlassSurface } from './GlassSurface';

export interface CopyEmailButtonProps {
  email: string;
  label: string;
  copiedLabel: string;
  errorLabel: string;
}

function CopyIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m5 13 4 4L19 7" />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" />
    </svg>
  );
}

type CopyStatus = 'idle' | 'copied' | 'error';
type LegacyDocument = { execCommand?: (commandId: string) => boolean };

/**
 * 剪贴板写入：优先 navigator.clipboard?.writeText，
 * 不可用或 reject 时回退隐藏只读 textarea + execCommand，finally 清理节点。
 */
async function copyText(text: string): Promise<boolean> {
  try {
    if (window.navigator.clipboard?.writeText) {
      await window.navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 回退到隐藏 textarea */
  }
  const input = document.createElement('textarea');
  input.value = text;
  input.setAttribute('readonly', '');
  input.style.position = 'fixed';
  input.style.opacity = '0';
  input.style.pointerEvents = 'none';
  document.body.appendChild(input);
  try {
    input.select();
    input.setSelectionRange(0, text.length);
    const legacy = document as unknown as LegacyDocument;
    return legacy.execCommand?.('copy') ?? false;
  } catch {
    return false;
  } finally {
    input.remove();
  }
}

/**
 * 玻璃复制按钮（Animate UI 三态 + Magic UI 复制微交互）。
 * 文案与邮箱均来自配置，由 Astro 侧传入。
 */
export function CopyEmailButton({ email, label, copiedLabel, errorLabel }: CopyEmailButtonProps) {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const handleCopy = async () => {
    const ok = await copyText(email);
    // 防连点竞态：每次状态切换都重置计时器
    if (timer.current) clearTimeout(timer.current);
    setStatus(ok ? 'copied' : 'error');
    timer.current = setTimeout(() => setStatus('idle'), ok ? 2000 : 2600);
  };

  const currentLabel = status === 'copied' ? copiedLabel : status === 'error' ? errorLabel : label;
  const announcement =
    status === 'copied'
      ? `${copiedLabel}：${email}`
      : status === 'error'
        ? `${errorLabel}：${email}`
        : '';

  return (
    <GlassSurface
      padding="6px 14px"
      cornerRadius={999}
      displacementScale={36}
      blurAmount={0.02}
      saturation={130}
      aberrationIntensity={1}
      elasticity={0.12}
      contentClassName="inline-flex items-center justify-center"
    >
      <button
        type="button"
        className="spring-hit text-text rounded-pill inline-flex items-center justify-center gap-2 border-0 bg-transparent p-0 text-xs font-semibold"
        onClick={handleCopy}
        aria-label={`${currentLabel}：${email}`}
      >
        <span key={status} className="icon-spring">
          {status === 'copied' ? <CheckIcon /> : status === 'error' ? <ErrorIcon /> : <CopyIcon />}
        </span>
        {currentLabel}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>
    </GlassSurface>
  );
}
