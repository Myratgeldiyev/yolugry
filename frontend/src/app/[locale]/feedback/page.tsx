import { Container } from '@/shared/ui/container';
import { Feedback } from './components/feedback';
import { ContactUs } from './components/contact-us';
import { pageMetadata } from '@/shared/lib/seo';

export const generateMetadata = pageMetadata('/feedback');

export default function FeedbackPage() {
  return (
    <Container>
      <section className="bg-white h-[calc(100vh-10vh)] overflow-y-scroll lg:h-auto mt-3 lg:mt-[120px] p-5 rounded-lg flex flex-col gap-5">
        <Feedback />
        <ContactUs />
      </section>
    </Container>
  );
}
