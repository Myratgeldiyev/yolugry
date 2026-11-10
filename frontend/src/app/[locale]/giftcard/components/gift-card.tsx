import { Card } from '@/shared/ui/card';
import { useTranslations } from 'next-intl';
import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';

export const GiftCard = () => {
  const ui = useTranslations('UI');
  return (
    <Card className="w-full gap-2">
      <Button
        icon={
          <Icon
            type="narrow-right"
            className="rotate-180 w-7 h-7"
            color="#000"
          />
        }
        aria-label={ui('back')}
        className="!self-start lg:hidden !px-0"
      />
      <h1 className="text-[22px]  font-semibold">{ui('giftCardTitle')}</h1>
      <p className="">{ui('giftCardText')}</p>
      <div className="flex flex-col gap-1">
        <span className="font-semibold">{ui('promoCode')}</span>
        <div className="flex items-center border rounded-xl px-3 py-1 gap-2">
          <Icon type="gift-card" className="w-5 h-5" color="#000" />
          <input
            type="text"
            placeholder="000 000 000"
            aria-label="000 000 000"
            className="w-full outline-none px-1 py-2"
          />
        </div>
        <Button
          title={ui('giftCardApply')}
          className="w-full bg-[--black-100] !rounded-lg mt-5 h-[52px]"
        />
      </div>
    </Card>
  );
};
