type Props = {
  size: number;
  className?: string;
};

export const BrandMark = ({ size, className }: Props) => (
  <img
    src="/favicon.svg"
    width={size}
    height={size}
    alt=""
    aria-hidden="true"
    className={className}
  />
);
