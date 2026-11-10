import Image from 'next/image';

interface P {
  title: string;
  image?: string;
  /** Optional call to action rendered under the title. */
  children?: React.ReactNode;
}

/** Centered illustration + message for empty lists. */
export const EmptyState = ({ title, image = '/my_trips.svg', children }: P) => (
  <div
    role="status"
    className="w-full flex flex-col gap-5 h-full lg:mt-8 items-center justify-center"
  >
    <Image
      src={image}
      alt=""
      width={100}
      height={100}
      className="w-full sm:w-[70%]"
    />
    <h3 className="text-center w-[70%] text-ink text-[18px] lg:text-heading font-semibold">
      {title}
    </h3>
    {children}
  </div>
);
