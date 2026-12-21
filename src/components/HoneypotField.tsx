interface HoneypotFieldProps {
  id: string;
  value: string;
  onChange: (nextValue: string) => void;
}

/**
 * Input tersembunyi anti-spam (honeypot) untuk formulir publik.
 */
export function HoneypotField({ id, value, onChange }: HoneypotFieldProps) {
  return (
    <div className="sr-only" aria-hidden="true">
      <label htmlFor={id}>Kosongkan kolom ini</label>
      <input
        id={id}
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
