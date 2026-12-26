import { useLayoutEffect, useRef } from 'react';

type Layer = { panel: HTMLElement; opener: HTMLElement | null };
const stack: Layer[] = [];

// Mount inside the dialog so focus remains contained through the exit animation.
export function ModalFocus() {
  const marker = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const panel = marker.current!.closest<HTMLElement>('[role="dialog"]')!;
    const layer = { panel, opener: document.activeElement as HTMLElement | null };
    stack.push(layer);
    panel.tabIndex = -1;
    const active = () => stack.at(-1) === layer && !document.querySelector('dialog[open]');
    const enter = () => panel.focus({ preventScroll: true });
    function guard(event: FocusEvent) {
      if (active() && !panel.contains(event.target as Node)) enter();
    }
    function cycle(event: KeyboardEvent) {
      if (event.key !== 'Tab' || !active()) return;
      const controls = Array.from(panel.querySelectorAll<HTMLElement>(
        'button, input, select, textarea, a[href], summary, [tabindex], [contenteditable="true"]'
      )).filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert]') &&
        el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
      const current = controls.indexOf(document.activeElement as HTMLElement);
      if (current < 0 || current === (event.shiftKey ? 0 : controls.length - 1)) {
        event.preventDefault();
        (controls.at(event.shiftKey ? -1 : 0) ?? panel).focus();
      }
    }
    document.addEventListener('keydown', cycle, true);
    document.addEventListener('focusin', guard);
    if (!panel.contains(layer.opener)) enter();
    return () => {
      document.removeEventListener('keydown', cycle, true);
      document.removeEventListener('focusin', guard);
      const index = stack.indexOf(layer);
      stack.splice(index, 1);
      // A replacement (e.g. cooking mode) may open before the old dialog leaves.
      for (const next of stack) {
        if (panel.contains(next.opener)) next.opener = layer.opener;
      }
      if (index === stack.length && !document.querySelector('dialog[open]')) {
        const target = layer.opener?.isConnected ? layer.opener : stack.at(-1)?.panel;
        target?.focus({ preventScroll: true });
      }
    };
  }, []);
  return <span hidden ref={marker} />;
}
