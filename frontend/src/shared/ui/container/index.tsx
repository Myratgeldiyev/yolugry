import { ReactNode } from 'react';

export const Container = ({ children }: { children: ReactNode }) => {
  return (
    <div className="xl:px-[150px] 2xl:px-[220px]  px-2 w-full xl:mx-auto">
      <div className="2xl:px-[50px]">{children}</div>
    </div>
  );
};
