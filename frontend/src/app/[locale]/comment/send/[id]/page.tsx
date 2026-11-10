import { Card } from '@/shared/ui/card';
import { Container } from '@/shared/ui/container';
import { SendComment } from '../../components/send-comment';

export default function SendCommentPage() {
  return (
    <Container>
      <div className=" w-full flex gap-x-5 mb-5  lg:mt-20  pt-5 lg:pt-10">
        <div className="w-[25%] hidden lg:flex"></div>
        <Card className="w-full lg:w-[45%] overflow-y-scroll max-h-[850px] lg:max-h-[800px]">
          <SendComment />
        </Card>
      </div>
    </Container>
  );
}
