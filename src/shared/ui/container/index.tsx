import { ReactNode } from "react";

export const Container = ({ children }: { children: ReactNode }) => {
  return (
    <div className="xl:px-[150px] 2xl:px-[300px] px-3 md:px-8  w-screen xl:mx-auto">
      <div className="2xl:px-[50px]">{children}</div>
    </div>
  );
};
