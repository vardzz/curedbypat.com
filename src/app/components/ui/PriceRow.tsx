type PriceRowProps = {
  label: string;
  priceText: string;
  note?: string;
};

export function PriceRow({ label, priceText, note }: PriceRowProps) {
  return (
    <li className="flex flex-col justify-between gap-1 px-5 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
      <div>
        <p className="text-base font-medium text-ink">{label}</p>
        {note ? <p className="text-sm text-ink-muted">{note}</p> : null}
      </div>
      <p className="shrink-0 text-sm font-semibold text-ink sm:text-base">
        {priceText}
      </p>
    </li>
  );
}
