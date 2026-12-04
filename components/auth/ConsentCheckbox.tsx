'use client';

import { useState, type ReactNode } from 'react';
import { CheckIcon } from '@/components/shared/icons';

interface ConsentCheckboxProps {
  children: ReactNode;
}

export function ConsentCheckbox({ children }: ConsentCheckboxProps) {
  const [checked, setChecked] = useState(true);

  return (
    <label className="flex items-start gap-3 bg-[#FBF1D6] rounded-[14px] px-4 py-[14px] mb-6 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => setChecked(event.target.checked)}
        className="sr-only"
      />
      <span className="flex-none w-6 h-6 rounded-[8px] bg-[#5FB97E] flex items-center justify-center mt-px">
        {checked && <CheckIcon className="w-[15px] h-[15px] text-white" />}
      </span>
      <span className="text-[14px] text-[#8A7234] leading-[1.45]">
        {children}
      </span>
    </label>
  );
}
