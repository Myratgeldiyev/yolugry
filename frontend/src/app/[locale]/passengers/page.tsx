import { Passengers } from './components';
import { pageMetadata } from '@/shared/lib/seo';

export const generateMetadata = pageMetadata('/passengers');

export default function PassengersPage() {
  return <Passengers />;
}
