import type * as React from 'react';

type Props = {
  children?: React.ReactNode | undefined;
  classPrefix?: string | undefined;
  globalClasses?: boolean | undefined;
};

/**
 * @deprecated Will be removed in v3
 */
export const IconSettingsProvider = ({ children }: Props) => {
  return children;
};
