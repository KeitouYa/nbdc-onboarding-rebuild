type BioFieldProps = {
  value: string;
  maxLength: number;
  onChange: (value: string) => void;
};

export default function BioField({ value, maxLength, onChange }: BioFieldProps) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <label htmlFor="bio" className="text-base font-semibold text-slate-900">
          Say hi
        </label>
        <span className="text-xs font-medium text-slate-500">
          {value.length}/{maxLength}
        </span>
      </div>

      <textarea
        id="bio"
        value={value}
        maxLength={maxLength}
        rows={4}
        placeholder="Tell people a little about yourself…"
        // maxLength blocks typing past the cap; the slice is a paste-safety net.
        onChange={(event) => onChange(event.target.value.slice(0, maxLength))}
        className="h-28 w-full resize-none overflow-y-auto rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 transition-colors duration-200 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
      />
    </div>
  );
}
