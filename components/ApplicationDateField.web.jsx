import { parseApplicationDate, toApplicationDate } from '../utils/applicationDates';

export default function ApplicationDateField({ date, onChange, disabled }) {
  const maximum = toApplicationDate(new Date());

  return (
    <input
      aria-label="Application Date"
      type="date"
      value={toApplicationDate(date)}
      max={maximum}
      disabled={disabled}
      onInput={(event) => {
        const value = event.currentTarget.value;
        if (event.currentTarget.validity.valid && value && value <= maximum) {
          onChange(parseApplicationDate(value));
        }
      }}
      style={{ boxSizing: 'border-box', width: '100%', minHeight: 50, borderRadius: 10, border: '1.5px solid #E2E7ED', padding: '0 12px', color: '#26384A', backgroundColor: '#FCFCFD', font: 'inherit' }}
    />
  );
}
