// utils/timeHelper.js
export function getISTDateTime() {
    const now = new Date();
    const options = { timeZone: 'Asia/Kolkata', hour12: false };
    const formatter = new Intl.DateTimeFormat('en-GB', {
      ...options,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  
    const parts = formatter.formatToParts(now);
    const getPart = type => parts.find(p => p.type === type)?.value;
  
    return `${getPart('year')}-${getPart('month')}-${getPart('day')} ${getPart('hour')}:${getPart('minute')}:${getPart('second')}`;
  }
  