type AgreementCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export default function AgreementCheckbox({ checked, onChange }: AgreementCheckboxProps) {
  return (
    <div className="flex items-start gap-3">
      <input
        id="agreement"
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-indigo-600"
      />
      <p className="text-sm text-slate-700">
        {/* The link sits outside the label so clicking it never toggles the checkbox. */}
        <label htmlFor="agreement" className="cursor-pointer select-none">
          I agree to the{" "}
        </label>
        <a
          href="#"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
          className="font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2 transition-colors duration-200 hover:text-indigo-800 hover:decoration-indigo-600"
        >
          Terms of Service and Privacy Policy
        </a>
      </p>
    </div>
  );
}
