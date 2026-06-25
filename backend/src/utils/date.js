// backend/src/utils/date.js

/**
 * Get the start of the UTC day (midnight UTC)
 * @param {Date} date - The date to get the start of day for
 * @returns {Date} - Date at UTC midnight
 */
function startOfUtcDay(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/**
 * Get the end of the UTC day (23:59:59.999 UTC)
 * @param {Date} date - The date to get the end of day for
 * @returns {Date} - Date at UTC 23:59:59.999
 */
function endOfUtcDay(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 23, 59, 59, 999));
}

/**
 * Format a date to ISO string
 * @param {Date} date - The date to format
 * @returns {string} - ISO string of the date
 */
function formatDate(date) {
  return new Date(date).toISOString();
}

/**
 * Format a date to a readable string
 * @param {Date} date - The date to format
 * @param {string} locale - The locale to use (default: 'en-US')
 * @returns {string} - Formatted date string
 */
function formatDateReadable(date, locale = 'en-US') {
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format a date to a short string
 * @param {Date} date - The date to format
 * @returns {string} - Short date string (MM/DD/YYYY)
 */
function formatDateShort(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Check if a date is today
 * @param {Date} date - The date to check
 * @returns {boolean} - True if the date is today
 */
function isToday(date) {
  const today = new Date();
  const d = new Date(date);
  return d.getDate() === today.getDate() &&
         d.getMonth() === today.getMonth() &&
         d.getFullYear() === today.getFullYear();
}

/**
 * Check if a date is in the past
 * @param {Date} date - The date to check
 * @returns {boolean} - True if the date is in the past
 */
function isPast(date) {
  return new Date(date) < new Date();
}

/**
 * Check if a date is in the future
 * @param {Date} date - The date to check
 * @returns {boolean} - True if the date is in the future
 */
function isFuture(date) {
  return new Date(date) > new Date();
}

/**
 * Add days to a date
 * @param {Date} date - The date to add days to
 * @param {number} days - Number of days to add
 * @returns {Date} - New date with days added
 */
function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Subtract days from a date
 * @param {Date} date - The date to subtract days from
 * @param {number} days - Number of days to subtract
 * @returns {Date} - New date with days subtracted
 */
function subtractDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() - days);
  return result;
}

/**
 * Get the difference in days between two dates
 * @param {Date} date1 - First date
 * @param {Date} date2 - Second date
 * @returns {number} - Number of days difference
 */
function daysBetween(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2 - d1);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Get an array of dates between two dates
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Date[]} - Array of dates
 */
function getDateRange(startDate, endDate) {
  const dates = [];
  let currentDate = new Date(startDate);
  const end = new Date(endDate);
  
  while (currentDate <= end) {
    dates.push(new Date(currentDate));
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return dates;
}

/**
 * Get the start of the month
 * @param {Date} date - The date to get month start for
 * @returns {Date} - First day of the month at midnight
 */
function startOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/**
 * Get the end of the month
 * @param {Date} date - The date to get month end for
 * @returns {Date} - Last day of the month at 23:59:59
 */
function endOfMonth(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

/**
 * Get the start of the week (Sunday)
 * @param {Date} date - The date to get week start for
 * @returns {Date} - First day of the week at midnight
 */
function startOfWeek(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Get the end of the week (Saturday)
 * @param {Date} date - The date to get week end for
 * @returns {Date} - Last day of the week at 23:59:59
 */
function endOfWeek(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  d.setDate(d.getDate() + (6 - day));
  d.setHours(23, 59, 59, 999);
  return d;
}

/**
 * Parse a date string safely
 * @param {string} dateStr - The date string to parse
 * @returns {Date|null} - Parsed date or null if invalid
 */
function safeParseDate(dateStr) {
  try {
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? null : date;
  } catch (error) {
    return null;
  }
}

module.exports = {
  startOfUtcDay,
  endOfUtcDay,
  formatDate,
  formatDateReadable,
  formatDateShort,
  isToday,
  isPast,
  isFuture,
  addDays,
  subtractDays,
  daysBetween,
  getDateRange,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  safeParseDate,
};