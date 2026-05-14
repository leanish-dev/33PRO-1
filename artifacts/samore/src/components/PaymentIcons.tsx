import React from "react";

function CardWrapper({ children, bg = "#fff" }: { children: React.ReactNode; bg?: string }) {
  return (
    <svg viewBox="0 0 52 34" xmlns="http://www.w3.org/2000/svg" style={{ display: "block", width: "100%", height: "100%" }}>
      <rect width="52" height="34" rx="4" fill={bg} />
      {children}
    </svg>
  );
}

export function VisaIcon() {
  return (
    <CardWrapper bg="#1A1F71">
      <text x="26" y="22" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontStyle="italic" fontSize="14" fill="#FFFFFF" letterSpacing="0.5">VISA</text>
    </CardWrapper>
  );
}

export function MastercardIcon() {
  return (
    <CardWrapper bg="#252525">
      <circle cx="20" cy="17" r="10" fill="#EB001B" />
      <circle cx="32" cy="17" r="10" fill="#F79E1B" />
      <path d="M26 9.5a10 10 0 0 1 0 15 10 10 0 0 1 0-15z" fill="#FF5F00" />
    </CardWrapper>
  );
}

export function EloIcon() {
  return (
    <CardWrapper bg="#FFF100">
      <text x="26" y="15" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="11" fill="#000000">elo</text>
      <rect x="8" y="19" width="36" height="3" rx="1.5" fill="#000000" />
      <rect x="8" y="24" width="22" height="3" rx="1.5" fill="#00A4E0" />
    </CardWrapper>
  );
}

export function HipercardIcon() {
  return (
    <CardWrapper bg="#CC0000">
      <text x="26" y="14" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="7" fill="#FFFFFF" letterSpacing="0.3">HIPER</text>
      <text x="26" y="24" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="7" fill="#FFFFFF" letterSpacing="0.3">CARD</text>
      <rect x="6" y="16" width="40" height="1.5" fill="#FF6666" />
    </CardWrapper>
  );
}

export function AmexIcon() {
  return (
    <CardWrapper bg="#2E77BC">
      <text x="26" y="16" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="8" fill="#FFFFFF" letterSpacing="1.5">AMERICAN</text>
      <text x="26" y="26" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="8" fill="#FFFFFF" letterSpacing="1">EXPRESS</text>
    </CardWrapper>
  );
}

export function PixIcon() {
  return (
    <CardWrapper bg="#32BCAD">
      {/* Pix diamond symbol */}
      <g transform="translate(10, 8)">
        <path d="M7.5 0 L13 5.5 L7.5 11 L2 5.5 Z" fill="#FFFFFF" opacity="0.9"/>
        <path d="M7.5 2.5 L10.5 5.5 L7.5 8.5 L4.5 5.5 Z" fill="#32BCAD"/>
      </g>
      <text x="33" y="19" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="11" fill="#FFFFFF">Pix</text>
    </CardWrapper>
  );
}

export function BoletoIcon() {
  return (
    <CardWrapper bg="#F5F5F5">
      <text x="26" y="13" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="7" fill="#333333" letterSpacing="0.3">BOLETO</text>
      {/* Barcode lines */}
      {[9, 11, 14, 16, 19, 21, 24, 27, 29, 32, 34, 36, 39, 41, 43].map((x, i) => (
        <rect key={i} x={x} y="17" width={i % 3 === 0 ? 2 : 1} height="12" fill="#333333" />
      ))}
    </CardWrapper>
  );
}

export function DebitoIcon() {
  return (
    <CardWrapper bg="#004B87">
      <rect x="6" y="10" width="18" height="14" rx="2" fill="#FFD700" />
      <rect x="6" y="14" width="18" height="4" fill="#FFA500" />
      <text x="37" y="19" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="7" fill="#FFFFFF" letterSpacing="0.2">DÉBITO</text>
    </CardWrapper>
  );
}

const iconMap: Record<string, React.FC> = {
  Visa: VisaIcon,
  Mastercard: MastercardIcon,
  Elo: EloIcon,
  Hipercard: HipercardIcon,
  Amex: AmexIcon,
  Pix: PixIcon,
  Boleto: BoletoIcon,
  Débito: DebitoIcon,
};

export function PaymentBadge({ name }: { name: string }) {
  const Icon = iconMap[name];
  if (!Icon) return null;
  return (
    <div
      title={name}
      className="rounded-md overflow-hidden shadow-sm border border-white/10"
      style={{ width: 52, height: 34 }}
    >
      <Icon />
    </div>
  );
}
