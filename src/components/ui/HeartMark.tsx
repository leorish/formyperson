interface HeartMarkProps {
  className?: string;
  filled?: boolean;
}

/** Original hand-drawn heart mark for ForMyPerson. */
export function HeartMark({ className = 'h-4 w-4', filled = true }: HeartMarkProps) {
  return (
    <svg
      viewBox="0 0 28 26"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? '0' : '2'}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 23.6C13.3 23.6 3.5 17.3 2.4 9.6C1.7 5 5.2 1.8 9.2 2.2C11.4 2.4 13.1 3.9 14 5.9C15.1 3.7 16.9 2.2 19.3 2.2C23.1 2.2 26.2 5.4 25.6 9.8C24.5 17.3 14.8 23.6 14 23.6Z" />
    </svg>
  );
}

/** Tiny hand-drawn heart doodle for paper margins and hero accents. */
export function HeartDoodle({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 30"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 26C13 23.4 4.5 16.8 4.2 10.2C4 6.1 7.2 3.5 10.6 4.1C13 4.5 14.8 6.4 16 8.8C17.2 6.2 19.2 4.2 21.8 4C25.3 3.7 28 6.6 27.8 10.6C27.5 17 18.8 23.6 16 26Z" />
    </svg>
  );
}

/** Hand-drawn curved arrow doodle. */
export function ArrowDoodle({ className = 'h-7 w-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 56 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 7 C 18 4, 34 9, 47 22" />
      <path d="M39 22 L 48 23 L 46 14" />
    </svg>
  );
}
