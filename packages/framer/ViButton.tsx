// Framer Code Component — Drop directly into Framer Assets -> Code
import { addPropertyControls, ControlType } from 'framer';
import { motion } from 'framer-motion';

const HEIGHTS = { sm: 32, md: 40, lg: 44, xl: 48 };
const PADDINGS = { sm: '0 12px', md: '0 16px', lg: '0 20px', xl: '0 24px' };
const FONT_SIZES = { sm: 12, md: 14, lg: 15, xl: 16 };

export default function ViButton(props: {
  label: string;
  variant: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'glass';
  size: 'sm' | 'md' | 'lg' | 'xl';
  radius: number;
  disabled: boolean;
  onTap?: () => void;
}) {
  const { label, variant, size, radius, disabled, onTap } = props;

  const palette = {
    primary: { bg: '#0A0A0A', color: '#FFFFFF', border: 'transparent' },
    secondary: { bg: '#FFFFFF', color: '#0A0A0A', border: '#E4E4E7' },
    outline: { bg: 'transparent', color: '#0A0A0A', border: '#A1A1AA' },
    ghost: { bg: 'transparent', color: '#0A0A0A', border: 'transparent' },
    destructive: { bg: '#DC2626', color: '#FFFFFF', border: 'transparent' },
    glass: { bg: 'rgba(255,255,255,0.72)', color: '#0A0A0A', border: '#E4E4E7' }
  }[variant];

  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onTap}
      whileHover={disabled ? undefined : { opacity: 0.92 }}
      whileTap={disabled ? undefined : { scale: 0.975 }}
      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
      style={{
        height: HEIGHTS[size],
        padding: PADDINGS[size],
        fontSize: FONT_SIZES[size],
        fontFamily: 'Satoshi, sans-serif',
        fontWeight: 600,
        borderRadius: radius,
        background: disabled ? '#F4F4F5' : palette.bg,
        color: disabled ? '#A1A1AA' : palette.color,
        border: `1px solid ${disabled ? '#E4E4E7' : palette.border}`,
        backdropFilter: variant === 'glass' ? 'blur(16px)' : undefined,
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {label}
    </motion.button>
  );
}

ViButton.defaultProps = {
  label: 'Button',
  variant: 'primary',
  size: 'md',
  radius: 8,
  disabled: false
};

addPropertyControls(ViButton, {
  label: { type: ControlType.String, title: 'Label' },
  variant: {
    type: ControlType.Enum,
    title: 'Style',
    options: ['primary', 'secondary', 'outline', 'ghost', 'destructive', 'glass'],
    optionTitles: ['Primary', 'Secondary', 'Outline', 'Ghost', 'Destructive', 'Glass']
  },
  size: {
    type: ControlType.Enum,
    title: 'Size',
    options: ['sm', 'md', 'lg', 'xl'],
    optionTitles: ['sm (32)', 'md (40)', 'lg (44)', 'xl (48)']
  },
  radius: { type: ControlType.Number, title: 'Radius', min: 0, max: 9999, step: 2 },
  disabled: { type: ControlType.Boolean, title: 'Disabled' }
});
