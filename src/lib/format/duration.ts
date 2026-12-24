export interface DurationWords {
  minute: string;
  minutes: string;
  hour: string;
  hours: string;
  and: string;
}

export const formatDuration = (minutes: number, words: DurationWords): string => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) {
    return `${String(remainingMinutes)} ${remainingMinutes === 1 ? words.minute : words.minutes}`;
  }

  const hourText = `${String(hours)} ${hours === 1 ? words.hour : words.hours}`;
  if (remainingMinutes === 0) {
    return hourText;
  }

  const minuteText = `${String(remainingMinutes)} ${remainingMinutes === 1 ? words.minute : words.minutes}`;
  return `${hourText} ${words.and} ${minuteText}`;
};
