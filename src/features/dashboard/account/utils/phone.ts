export const toE164 = (phone: string) => {
  if (phone.startsWith('+')) return phone;
  if (phone.startsWith('0')) return `+20${phone.slice(1)}`;   // 011... -> +2011...
  return `+20${phone}`;
};

export const toLocal = (phone: string) =>
  phone.startsWith('+20') ? `0${phone.slice(3)}` : phone;