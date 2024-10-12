'use client';
import { Container } from '@/shared/ui/container';
import { Sidebar } from '@/widgets/sidebar';
import { useRouter } from 'next/navigation';
import { ReactNode } from 'react';

interface P {
  children: ReactNode;
}
const SidebarLayout = ({ children }: P) => {
  const router = useRouter();

  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 ">
        <Sidebar />

        <div className="w-full  lg:mt-0 lg:w-[45%] flex flex-col ">
          {children}
        </div>
      </div>
    </Container>
  );
};
export default SidebarLayout;
