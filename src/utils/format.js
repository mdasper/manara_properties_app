import dayjs from 'dayjs';
export const formatINR = (amount) => {
    const safe = Number.isFinite(amount) ? amount : 0;
    return `₹${safe.toLocaleString('en-IN')}`;
};
export const formatDate = (isoDate, pattern = 'DD MMM YYYY') => {
    return dayjs(isoDate).format(pattern);
};
export const getInitials = (name) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0)
        return '?';
    if (parts.length === 1)
        return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};
