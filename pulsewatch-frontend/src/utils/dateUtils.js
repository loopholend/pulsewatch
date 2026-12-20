/**
 * Parse a timestamp string returned by the backend (stored/serialized as UTC LocalDateTime).
 * Appends 'Z' when no explicit timezone offset is present so non-UTC browsers
 * (e.g., IST UTC+05:30) do not misread UTC strings as local wall-clock time.
 */
export const parseServerDate = (value) => {
    if (!value) return null;
    if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
    const str = String(value).trim();
    if (!str) return null;
    const hasTimezone = /(?:[zZ]|[+-]\d{2}:?\d{2})$/.test(str);
    const parsed = new Date(hasTimezone ? str : `${str}Z`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Convert a browser <input type="datetime-local"> value into a UTC ISO-8601
 * string without timezone suffix ("YYYY-MM-DDTHH:mm:ss") for backend LocalDateTime.
 */
export const toUtcNaiveIsoString = (localDateTimeValue) => {
    if (!localDateTimeValue) return '';
    const date = new Date(localDateTimeValue);
    if (Number.isNaN(date.getTime())) return localDateTimeValue;
    return date.toISOString().slice(0, 19);
};

export const formatServerTime = (value, options = { hour: '2-digit', minute: '2-digit' }) => {
    const date = parseServerDate(value);
    return date ? date.toLocaleTimeString([], options) : '—';
};

export const formatServerDateTime = (
    value,
    options = { dateStyle: 'short', timeStyle: 'short' }
) => {
    const date = parseServerDate(value);
    return date ? date.toLocaleString([], options) : '—';
};

export const formatServerMonthDayTime = (value) => {
    const date = parseServerDate(value);
    return date
        ? date.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
        : '—';
};
