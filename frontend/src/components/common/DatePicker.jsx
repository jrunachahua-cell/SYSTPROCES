
import React from "react";
import "../../styles/common/datePicker.css";

function DatePicker({
    name,
    value = "",
    onChange,
    placeholder = "Seleccionar fecha",
    label = "Fecha",
    required = false,
    disabled = false,
    min,
    max
}) {
    return (
        <div className="date-picker">

            <label
                className="date-picker-label"
                htmlFor={name}
            >
                {label}

                {required && (
                    <span className="date-picker-required">
                        *
                    </span>
                )}
            </label>

            <input
                id={name}
                name={name}
                type="date"
                className="date-picker-input"
                value={value || ""}
                onChange={(event) => onChange?.(event.target.value)}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                min={min}
                max={max}
            />

        </div>
    );
}

export default DatePicker;
