import { BrandMark } from '@/shared/BrandMark';

export const LoadingScreen = () => (
  <div className="flex flex-1 items-center justify-center">
    <BrandMark size={56} className="animate-pulse opacity-40 motion-reduce:animate-none" />
  </div>
);
