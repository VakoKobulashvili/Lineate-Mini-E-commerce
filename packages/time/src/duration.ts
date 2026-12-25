export type Duration = {
  seconds?: number;
  minutes?: number;
  hours?: number;
  days?: number;
};

export function toSeconds({
  seconds = 0,
  minutes = 0,
  hours = 0,
  days = 0,
}: Duration) {
  return seconds + minutes * 60 + hours * 60 * 60 + days * 24 * 60 * 60;
}

export function toMilliseconds(duration: Duration) {
  return toSeconds(duration) * 1000;
}
