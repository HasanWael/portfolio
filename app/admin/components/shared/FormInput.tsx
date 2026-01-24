/**
 * Shared Form Input Component
 */

interface FormInputProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    type?: string;
    required?: boolean;
    id?: string;
    name?: string;
}

export default function FormInput({
    label,
    value,
    onChange,
    placeholder,
    type = 'text',
    required = false,
    id,
    name
}: FormInputProps) {
    const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
    const inputName = name || inputId;

    return (
        <div className="space-y-1.5">
            <label
                htmlFor={inputId}
                className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
            >
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
                id={inputId}
                name={inputName}
                type={type}
                value={value || ''}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                required={required}
                className="w-full px-3 py-2 bg-white dark:bg-[#121212] border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-black dark:text-white focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all"
            />
        </div>
    );
}
