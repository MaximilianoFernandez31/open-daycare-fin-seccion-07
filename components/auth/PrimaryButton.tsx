import Link from 'next/link';
import type { ReactNode } from 'react';

interface PrimaryButtonProps {
  href: string;
  children: ReactNode;
}

export function PrimaryButton({ href, children }: PrimaryButtonProps) {
  return (
    <Link
      href={href}
      className="block w-full text-center py-[15px] rounded-[15px] bg-gradient-to-b from-[#F4977E] to-[#EE8164] text-white font-extrabold text-[16px] shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)]"
    >
      {children}
    </Link>
  );
}
