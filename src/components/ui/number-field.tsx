import { useState } from 'react';

import { TextField } from '@/components/ui/text-field';
import { inRange } from '@/lib/setup';

type NumberFieldProps = {
  label: string;
  value: number | null;
  min: number;
  max: number;
  /** Izinkan satu angka di belakang koma. */
  decimal?: boolean;
  onChange: (value: number | null) => void;
  /** Pesan sendiri untuk angka di luar rentang; default menyebut rentangnya. */
  rangeMessage?: string;
};

/**
 * Isian angka yang mulai kosong. `onChange` menerima angka apa adanya (juga di luar rentang)
 * atau `null`; pemanggil memeriksa rentang dengan `inRange` sebelum lanjut.
 */
export function NumberField({ label, value, min, max, decimal, onChange, rangeMessage }: NumberFieldProps) {
  const [text, setText] = useState(value == null ? '' : String(value).replace('.', ','));
  const [touched, setTouched] = useState(false);
  const bad = touched && text !== '' && !inRange(value, { min, max });

  return (
    <TextField
      label={label}
      value={text}
      keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
      maxLength={5}
      onBlur={() => setTouched(true)}
      errorText={bad ? (rangeMessage ?? `Isi antara ${min} dan ${max}`) : undefined}
      onChangeText={(raw) => {
        const clean = raw.replace(decimal ? /[^\d.,]/g : /\D/g, '');
        setText(clean);
        const parsed = Number(clean.replace(',', '.'));
        onChange(clean === '' || !Number.isFinite(parsed) ? null : Math.round(parsed * 10) / 10);
      }}
    />
  );
}
