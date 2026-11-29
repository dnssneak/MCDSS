// For example "1 patient" or "18 patients".
export const formatCount = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;
