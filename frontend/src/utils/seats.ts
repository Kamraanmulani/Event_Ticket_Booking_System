/** At or below this many seats, say "Only N left" to show they are running out. */
const FEW_SEATS = 10;

export interface SeatStatus {
  level: 'sold-out' | 'few' | 'available';
  label: string;
}

export function seatStatus(seats: number): SeatStatus {
  if (seats === 0) return { level: 'sold-out', label: 'Sold out' };
  if (seats <= FEW_SEATS) return { level: 'few', label: `Only ${seats} left` };
  return { level: 'available', label: `${seats} seats left` };
}
