import clsx from 'clsx';
import React from 'react';

type P = React.HTMLAttributes<HTMLDivElement>;

/** White raised panel that page content sits in. */
export const Card = ({ className, children, ...props }: P) => (
  <div
    className={clsx(
      'bg-white rounded-card shadow-card py-8 px-7 flex flex-col',
      className,
    )}
    {...props}
  >
    {children}
  </div>
);
