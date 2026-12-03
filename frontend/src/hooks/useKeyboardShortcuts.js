import { useEffect } from 'react';

/**
 * Registers global keyboard shortcuts for accessible navigation and actions.
 * Ignores keystrokes when focus is inside form inputs or textareas.
 */
export function useKeyboardShortcuts(shortcutMap = {}, enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;

    const handleKeyDown = (event) => {
      const target = event.target;
      const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) {
        return;
      }

      const keyCombo = [
        event.ctrlKey || event.metaKey ? 'mod' : '',
        event.shiftKey ? 'shift' : '',
        event.altKey ? 'alt' : '',
        event.key.toLowerCase(),
      ]
        .filter(Boolean)
        .join('+');

      const handler = shortcutMap[keyCombo] || shortcutMap[event.key.toLowerCase()];
      if (typeof handler === 'function') {
        event.preventDefault();
        handler(event);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcutMap, enabled]);
}
