import { Button } from '@/app/[locale]/components/button';
import { Icon } from '@/app/[locale]/components/icon';

export const GiftCard = () => {
  return (
    <div className="w-full flex flex-col gap-2 bg-white rounded-3xl shadow-md py-8 px-7">
      <Button
        icon={
          <Icon
            type="narrow-right"
            className="rotate-180 w-7 h-7"
            color="#000"
          />
        }
        className="!self-start lg:hidden !px-0"
      />
      <h1 className="text-[22px]  font-semibold">Gift Card Promo</h1>
      <p className="">
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Accusantium,
        culpa mollitia delectus officiis
      </p>
      <div className="flex flex-col gap-1">
        <span className="font-semibold">Promo</span>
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
          title="Get gift card"
          className="w-full bg-[--black-100] !rounded-lg mt-5 h-[52px]"
        />
      </div>
    </div>
  );
};
