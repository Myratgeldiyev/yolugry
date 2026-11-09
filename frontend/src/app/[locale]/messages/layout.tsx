import { MobLayout } from '@/widgets/mobile-header';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <MobLayout>{children}</MobLayout>;
}
