import { Container } from '@/shared/ui/container';
import { TermsOfUse } from './components/terms';
import { pageMetadata } from '@/shared/lib/seo';

export const generateMetadata = pageMetadata('/terms-of-use');

export default function termsOfUsePage() {
  return (
    <Container>
      <section className="bg-white h-[calc(100vh-10vh)] overflow-y-scroll lg:h-screen mt-3 lg:mt-[120px] p-5 rounded-lg flex flex-col gap-5">
        <TermsOfUse />
      </section>
    </Container>
  );
}
