import { Container } from '@/shared/ui/container';
import { MobLayout } from '@/widgets/mobile-header';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <MobLayout>
      <Container>
        <div className="w-full max-w-[760px] mx-auto pt-3 lg:pt-10 lg:mt-20 mb-[90px] lg:mb-8">
          {children}
        </div>
      </Container>
    </MobLayout>
  );
}
