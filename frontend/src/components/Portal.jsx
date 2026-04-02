import { createPortal } from 'react-dom';

/**
 * Renders children directly into document.body, escaping
 * any CSS transform/stacking-context issues in the component tree.
 */
export default function Portal({ children }) {
  return createPortal(children, document.body);
}
