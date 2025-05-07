const normalizeDateString = (dateStr: string) => {
    return dateStr.replace(/([+-]\d{1,2})$/, (match) => {
      const num = Number(match);
      return (num < 10 && num > -10)
        ? (num >= 0 ? '+0' : '-0') + Math.abs(num) + ':00'
        : match + ':00';
    });
  }
export default normalizeDateString;
  