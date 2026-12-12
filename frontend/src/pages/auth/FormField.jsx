// Label + input, styled like the Figma form fields.
export default function FormField({ label, id, ...inputProps }) {
    const fieldId = id ?? inputProps.name;
    return (
        <label htmlFor={fieldId} className="flex flex-col gap-1">
            <span className="text-[13px] font-medium leading-[18px] text-ink">{label}</span>
            <input
                id={fieldId}
                className="w-full rounded-lg border border-line bg-white px-[17px] py-[11px] text-sm leading-[22px] text-ink transition placeholder:text-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                {...inputProps}
            />
        </label>
    );
}