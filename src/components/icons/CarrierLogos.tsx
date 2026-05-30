import React from 'react';

export const USPSLogo: React.FC<{ className?: string }> = ({ className = 'w-24 h-auto' }) => (
  <svg className={className} viewBox="0 0 200 50" xmlns="http://www.w3.org/2000/svg">
    <rect width="200" height="50" rx="4" fill="#333366"/>
    <text x="100" y="22" textAnchor="middle" fill="#FFFFFF" fontFamily="Inter, Arial, sans-serif" fontWeight="800" fontSize="18" letterSpacing="2">USPS</text>
    <text x="100" y="36" textAnchor="middle" fill="#FFFFFF" fontFamily="Inter, Arial, sans-serif" fontWeight="400" fontSize="7" letterSpacing="0.5">UNITED STATES POSTAL SERVICE</text>
    <rect x="10" y="44" width="180" height="2" fill="#CC0000" rx="1"/>
  </svg>
);

export const UPSLogo: React.FC<{ className?: string }> = ({ className = 'w-24 h-auto' }) => (
  <svg className={className} viewBox="0 0 200 50" xmlns="http://www.w3.org/2000/svg">
    <rect width="200" height="50" rx="4" fill="#351C15"/>
    <rect x="65" y="5" width="70" height="40" rx="5" fill="#FFB500"/>
    <text x="100" y="32" textAnchor="middle" fill="#351C15" fontFamily="Inter, Arial, sans-serif" fontWeight="800" fontSize="20" letterSpacing="1">UPS</text>
    <path d="M80 10 L100 6 L120 10" stroke="#351C15" strokeWidth="2" fill="none"/>
  </svg>
);

export const FedExLogo: React.FC<{ className?: string }> = ({ className = 'w-24 h-auto' }) => (
  <svg className={className} viewBox="0 0 200 50" xmlns="http://www.w3.org/2000/svg">
    <rect width="200" height="50" rx="4" fill="#FFFFFF" stroke="#E5E5E5" strokeWidth="1"/>
    <text x="65" y="34" textAnchor="middle" fill="#4D148C" fontFamily="Inter, Arial, sans-serif" fontWeight="800" fontSize="24">Fed</text>
    <text x="130" y="34" textAnchor="middle" fill="#FF6600" fontFamily="Inter, Arial, sans-serif" fontWeight="800" fontSize="24">Ex</text>
  </svg>
);

export const VisaLogo: React.FC<{ className?: string }> = ({ className = 'h-6 w-auto' }) => (
  <svg className={className} viewBox="0 0 80 26" xmlns="http://www.w3.org/2000/svg">
    <rect width="80" height="26" rx="3" fill="#1A1F71"/>
    <text x="40" y="18" textAnchor="middle" fill="#FFFFFF" fontFamily="Inter, Arial, sans-serif" fontWeight="700" fontSize="14" fontStyle="italic">VISA</text>
  </svg>
);

export const MastercardLogo: React.FC<{ className?: string }> = ({ className = 'h-6 w-auto' }) => (
  <svg className={className} viewBox="0 0 80 26" xmlns="http://www.w3.org/2000/svg">
    <rect width="80" height="26" rx="3" fill="#F5F5F5"/>
    <circle cx="32" cy="13" r="10" fill="#EB001B"/>
    <circle cx="48" cy="13" r="10" fill="#F79E1B"/>
    <circle cx="40" cy="13" r="6" fill="#FF5F00"/>
  </svg>
);

export const AmexLogo: React.FC<{ className?: string }> = ({ className = 'h-6 w-auto' }) => (
  <svg className={className} viewBox="0 0 80 26" xmlns="http://www.w3.org/2000/svg">
    <rect width="80" height="26" rx="3" fill="#006FCF"/>
    <text x="40" y="17" textAnchor="middle" fill="#FFFFFF" fontFamily="Inter, Arial, sans-serif" fontWeight="700" fontSize="9">AMEX</text>
  </svg>
);

export const DiscoverLogo: React.FC<{ className?: string }> = ({ className = 'h-6 w-auto' }) => (
  <svg className={className} viewBox="0 0 80 26" xmlns="http://www.w3.org/2000/svg">
    <rect width="80" height="26" rx="3" fill="#F5F5F5"/>
    <text x="40" y="17" textAnchor="middle" fill="#FF6600" fontFamily="Inter, Arial, sans-serif" fontWeight="700" fontSize="10">DISCOVER</text>
  </svg>
);

export const ApplePayLogo: React.FC<{ className?: string }> = ({ className = 'h-8 w-auto' }) => (
  <svg className={className} viewBox="0 0 100 40" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="40" rx="6" fill="#000000"/>
    <text x="50" y="26" textAnchor="middle" fill="#FFFFFF" fontFamily="Inter, Arial, sans-serif" fontWeight="500" fontSize="14">Pay</text>
    <circle cx="25" cy="18" r="4" fill="#FFFFFF"/>
    <path d="M21 24 Q25 30 29 24" stroke="#FFFFFF" strokeWidth="1.5" fill="none"/>
  </svg>
);

export const GooglePayLogo: React.FC<{ className?: string }> = ({ className = 'h-8 w-auto' }) => (
  <svg className={className} viewBox="0 0 100 40" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="40" rx="6" fill="#FFFFFF" stroke="#E0E0E0" strokeWidth="1"/>
    <text x="10" y="26" fill="#4285F4" fontFamily="Inter, Arial, sans-serif" fontWeight="500" fontSize="12">G</text>
    <text x="22" y="26" fill="#EA4335" fontFamily="Inter, Arial, sans-serif" fontWeight="500" fontSize="12">o</text>
    <text x="34" y="26" fill="#FBBC05" fontFamily="Inter, Arial, sans-serif" fontWeight="500" fontSize="12">o</text>
    <text x="46" y="26" fill="#4285F4" fontFamily="Inter, Arial, sans-serif" fontWeight="500" fontSize="12">g</text>
    <text x="58" y="26" fill="#34A853" fontFamily="Inter, Arial, sans-serif" fontWeight="500" fontSize="12">l</text>
    <text x="66" y="26" fill="#EA4335" fontFamily="Inter, Arial, sans-serif" fontWeight="500" fontSize="12">e</text>
    <text x="80" y="26" fill="#5F6368" fontFamily="Inter, Arial, sans-serif" fontWeight="500" fontSize="12">Pay</text>
  </svg>
);

export const PayPalLogo: React.FC<{ className?: string }> = ({ className = 'h-8 w-auto' }) => (
  <svg className={className} viewBox="0 0 100 40" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="40" rx="6" fill="#FFFFFF" stroke="#E0E0E0" strokeWidth="1"/>
    <text x="15" y="26" fill="#003087" fontFamily="Inter, Arial, sans-serif" fontWeight="700" fontSize="14">Pay</text>
    <text x="55" y="26" fill="#009CDE" fontFamily="Inter, Arial, sans-serif" fontWeight="700" fontSize="14">Pal</text>
  </svg>
);

export const BankIcon: React.FC<{ className?: string }> = ({ className = 'h-8 w-auto' }) => (
  <svg className={className} viewBox="0 0 100 40" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="40" rx="6" fill="#1E3A5F"/>
    <path d="M20 12 L50 6 L80 12" stroke="#FFFFFF" strokeWidth="2" fill="none"/>
    <rect x="25" y="14" width="6" height="12" fill="#FFFFFF" rx="1"/>
    <rect x="37" y="14" width="6" height="12" fill="#FFFFFF" rx="1"/>
    <rect x="49" y="14" width="6" height="12" fill="#FFFFFF" rx="1"/>
    <rect x="61" y="14" width="6" height="12" fill="#FFFFFF" rx="1"/>
    <rect x="73" y="14" width="6" height="12" fill="#FFFFFF" rx="1"/>
    <rect x="20" y="28" width="64" height="3" fill="#FFFFFF" rx="1"/>
    <text x="50" y="37" textAnchor="middle" fill="#FFFFFF" fontFamily="Inter, Arial, sans-serif" fontWeight="500" fontSize="5">BANK TRANSFER</text>
  </svg>
);
