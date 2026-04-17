const L_CODE = [
  '0001101', '0011001', '0010011', '0111101', '0100011',
  '0110001', '0101111', '0111011', '0110111', '0001011',
] as const;

const G_CODE = [
  '0100111', '0110011', '0011011', '0100001', '0011101',
  '0111001', '0000101', '0010001', '0001001', '0010111',
] as const;

const R_CODE = [
  '1110010', '1100110', '1101100', '1000010', '1011100',
  '1001110', '1010000', '1000100', '1001000', '1110100',
] as const;

const PARITY_PATTERNS = [
  'LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
  'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL',
] as const;

function computeChecksum(first12: string): number {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const d = Number(first12[i]);
    sum += i % 2 === 0 ? d : d * 3;
  }
  return (10 - (sum % 10)) % 10;
}

function normalizeToEan13(value: string): string | null {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 13) return digits;
  if (digits.length === 12) return digits + String(computeChecksum(digits));
  return null;
}

function encode(code: string): string {
  const first = Number(code[0]);
  const pattern = PARITY_PATTERNS[first];
  let bits = '101';
  for (let i = 0; i < 6; i++) {
    const d = Number(code[i + 1]);
    bits += (pattern[i] === 'L' ? L_CODE : G_CODE)[d];
  }
  bits += '01010';
  for (let i = 0; i < 6; i++) {
    bits += R_CODE[Number(code[i + 7])];
  }
  bits += '101';
  return bits;
}

export interface Ean13BarcodeProps {
  value: string;
  moduleWidth?: number;
  barHeight?: number;
  showText?: boolean;
  className?: string;
}

export function Ean13Barcode({
  value,
  moduleWidth = 2,
  barHeight = 60,
  showText = true,
  className,
}: Ean13BarcodeProps) {
  const full = normalizeToEan13(value);

  if (!full) {
    return (
      <span
        className={className}
        style={{
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          color: 'var(--on-surface-muted)',
        }}
      >
        {value}{' '}
        <span style={{ fontSize: 12 }}>(không phải EAN-13 hợp lệ)</span>
      </span>
    );
  }

  const bits = encode(full);
  const quietZone = 11 * moduleWidth;
  const width = bits.length * moduleWidth + quietZone * 2;

  const bars = [];
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === '1') {
      bars.push(
        <rect
          key={i}
          x={quietZone + i * moduleWidth}
          y={0}
          width={moduleWidth}
          height={barHeight}
          fill="var(--on-surface)"
        />
      );
    }
  }

  const displayText = `${full[0]} ${full.slice(1, 7)} ${full.slice(7)}`;

  return (
    <div
      className={className}
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        padding: 8,
        background: 'var(--surface-container-lowest)',
        borderRadius: 'var(--radius)',
      }}
    >
      <svg
        width={width}
        height={barHeight}
        viewBox={`0 0 ${width} ${barHeight}`}
        role="img"
        aria-label={`Mã vạch EAN-13: ${full}`}
      >
        {bars}
      </svg>
      {showText && (
        <span
          style={{
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 14,
            fontWeight: 500,
            letterSpacing: '0.1em',
            color: 'var(--on-surface)',
          }}
        >
          {displayText}
        </span>
      )}
    </div>
  );
}
