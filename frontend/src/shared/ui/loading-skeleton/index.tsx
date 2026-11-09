import clsx from 'clsx';

interface Props {
  className?: string;
  secondary?: boolean;
  children?: React.ReactNode;
}

export const BaseSkeleton: React.FC<Props> = ({
  className,
  secondary = false,
  children,
}) => {
  return (
    <div
      className={clsx(
        'relative overflow-hidden rounded-[12px] h-[100px] duration-300',
        className,
        {
          'bg-[#E2E4E9]': true,
        },
      )}
    >
      <div className="absolute inset-0 min-h-full rounded-md bg-gradient-to-r from-transparent via-[#F1F1F1] to-transparent animate-wave"></div>
    </div>
  );
};
