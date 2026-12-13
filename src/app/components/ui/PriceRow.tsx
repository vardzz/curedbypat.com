type PriceRowProps = {
  label: string;
  priceText: string;
  note?: string;
};

export function PriceRow({ label, priceText, note }: PriceRowProps) {
  return (
    <li className="flex flex-col justify-between gap-1 px-5 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
      <div>
        <p className="text-ink text-base font-medium">{label}</p>
        {note ? <p className="text-ink-muted text-sm">{note}</p> : null}
      </div>
      <p className="text-ink shrink-0 text-sm font-semibold sm:text-base">
        {priceText}
      </p>
    </li>
  );
}
