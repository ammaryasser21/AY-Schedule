import { BRAND } from '../../constants/brand';

export default function Icon({ name, size = 16, className = '', accent = false }) {
  const stroke = accent ? BRAND.orange : 'currentColor';
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke,
    strokeWidth: 1.5,
    strokeLinecap: 'square',
    strokeLinejoin: 'miter',
    className: `shrink-0 ${className}`,
  };

  switch (name) {
    case 'plus': return <svg {...props}><path d="M12 4V20M4 12H20" /></svg>;
    case 'close': return <svg {...props}><path d="M5 5L19 19M19 5L5 19" /></svg>;
    case 'check': return <svg {...props}><path d="M4 12L9.5 17.5L20 6.5" /></svg>;
    case 'calendar': return <svg {...props}><rect x="3" y="5" width="18" height="16" /><path d="M3 10H21M8 3V7M16 3V7" /></svg>;
    case 'grid': return <svg {...props}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" stroke={accent ? BRAND.orange : stroke} /></svg>;
    case 'list': return <svg {...props}><path d="M8 6H21M8 12H21M8 18H21M3 6H4M3 12H4M3 18H4" /></svg>;
    case 'export': return <svg {...props}><rect x="3" y="4" width="18" height="16" /><path d="M3 15L9 10L14 14L17 11L21 15" /><rect x="15" y="7" width="2" height="2" fill={BRAND.orange} stroke="none" /></svg>;
    case 'bell': return <svg {...props}><path d="M6 16V10C6 6.69 8.69 4 12 4C15.31 4 18 6.69 18 10V16L20 18H4L6 16Z" /><path d="M10 21H14" /></svg>;
    case 'bellOff': return <svg {...props}><path d="M6 16V10C6 6.69 8.69 4 12 4C15.31 4 18 6.69 18 10V16L20 18H4L6 16Z" /><path d="M3 3L21 21" /></svg>;
    case 'user': return <svg {...props}><rect x="8" y="4" width="8" height="8" /><path d="M4 20V16H20V20" /></svg>;
    case 'chevronRight': return <svg {...props}><path d="M9 5L16 12L9 19" /></svg>;
    case 'chevronLeft': return <svg {...props}><path d="M15 5L8 12L15 19" /></svg>;
    case 'chevronDown': return <svg {...props}><path d="M5 9L12 16L19 9" /></svg>;
    case 'edit': return <svg {...props}><path d="M4 20H8L19 9L15 5L4 16V20Z" /><path d="M13 7L17 11" /></svg>;
    case 'trash': return <svg {...props}><path d="M4 6H20M9 6V3H15V6M6 6V20H18V6M10 10V16M14 10V16" /></svg>;
    case 'download': return <svg {...props}><path d="M12 3V15M7 10L12 15L17 10M4 20H20" /></svg>;
    case 'upload': return <svg {...props}><path d="M12 15V3M7 8L12 3L17 8M4 20H20" /></svg>;
    case 'share': return <svg {...props}><rect x="16" y="3" width="5" height="5" /><rect x="3" y="9.5" width="5" height="5" /><rect x="16" y="16" width="5" height="5" /><path d="M8 11L16 6.5M8 13L16 17.5" /></svg>;
    case 'sliders': return <svg {...props}><path d="M4 6H20M4 12H20M4 18H20" /><rect x="7" y="4" width="3" height="4" fill={BRAND.bg} /><rect x="14" y="10" width="3" height="4" fill={BRAND.bg} /><rect x="9" y="16" width="3" height="4" fill={BRAND.bg} /></svg>;
    case 'flag': return <svg {...props}><path d="M5 3V21M5 4H19L16 9L19 14H5" /></svg>;
    case 'layers': return <svg {...props}><path d="M12 3L21 8L12 13L3 8L12 3Z" /><path d="M3 13L12 18L21 13" /><path d="M3 17L12 22L21 17" /></svg>;
    case 'logout': return <svg {...props}><path d="M14 4H4V20H14M10 12H21M17 8L21 12L17 16" /></svg>;
    case 'sync': return <svg {...props}><path d="M20 7H8V3L3 8L8 13V9H20V7Z" /><path d="M4 17H16V21L21 16L16 11V15H4V17Z" /></svg>;
    default: return null;
  }
}