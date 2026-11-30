import { BRAND_ASSETS } from '../../constants/brand';

export default function JadwaliLogo({ size = 36 }) {
  const px = Number(size) || 36;
  return (
    <img
      src={BRAND_ASSETS.iconDarkBg}
      width={px}
      height={px}
      style={{ width: `${px}px`, height: `${px}px` }}
      alt="جدولي"
      className="shrink-0 select-none block object-contain"
      draggable={false}
    />
  );
}