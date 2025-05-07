const unixToCreatedTime = (unixTimestamp: number, timeZone = 'Europe/Moscow') => {
  const date = new Date(unixTimestamp * 1000);

  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: timeZone,
    timeZoneName: 'shortOffset'
  };

  const parts = new Intl.DateTimeFormat('en-GB', options).formatToParts(date);

  const get = (type: string) => parts.find(p => p.type === type)?.value.padStart(2, '0');
  const year = get('year');
  const month = get('month');
  const day = get('day');
  const hour = get('hour');
  const minute = get('minute');
  const second = get('second');

  let offset = parts.find(p => p.type === 'timeZoneName')?.value.replace('GMT', '') || '+00';

  const match = offset.match(/^([+-])(\d{1,2})$/);
  if (match) {
    const sign = match[1];
    const hourOffset = match[2].padStart(2, '0');
    offset = `${sign}${hourOffset}:00`;
  } else if (offset === 'Z' || offset === '+00:00' || offset === '-00:00') {
    offset = '+00:00';
  }

  return `${year}-${month}-${day}T${hour}:${minute}:${second}${offset}`;
}

export default unixToCreatedTime;