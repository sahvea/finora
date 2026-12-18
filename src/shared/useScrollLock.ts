import { useEffect } from 'react';

export const useScrollLock = (active: boolean) => {
  useEffect(() => {
    if (!active) {
      return;
    }

    const { body } = document;
    const offset = window.scrollY;
    const previous = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };

    body.style.position = 'fixed';
    body.style.top = `-${offset}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overflow = 'hidden';

    return () => {
      Object.assign(body.style, previous);
      window.scrollTo(0, offset);
    };
  }, [active]);
};
