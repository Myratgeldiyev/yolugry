import { Drivers } from './components';
import { pageMetadata } from '@/shared/lib/seo';

export const generateMetadata = pageMetadata('/about-drivers');

export default function AboutDriversPage() {
  return <Drivers />;
}
