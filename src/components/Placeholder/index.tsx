import type {ReactNode} from 'react';
import Admonition from '@theme/Admonition';

/**
 * Marks text that still needs to be written or verified. Visible in
 * `npm start` only; production builds render nothing.
 */
export default function Placeholder({children}: {children: ReactNode}) {
  if (process.env.NODE_ENV === 'production') return null;
  return (
    <Admonition type="caution" title="placeholder">
      {children}
    </Admonition>
  );
}
