const drawings = [
  'M6 5h12v15H6z M9 3v4h6V3z M9 11h6 M9 15h4',
  'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4 M8 15l3 3 5-5',
  'M12 3L2 21h20z M12 10v4 M12 17v.1',
  'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
  'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  'M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 12l3 3 5-6',
];
export default function Artwork({
  id,
  title,
  workshop,
  folder,
}: {
  id: string;
  title: string;
  workshop: boolean;
  folder?: boolean;
}) {
  const icon =
    id === 'calendar' || /mon-cse/.test(id)
      ? 1
      : /inspection|chasse/.test(id)
        ? 4
        : /accident/.test(id)
          ? 2
          : /duerp/.test(id)
            ? 5
            : workshop
              ? 3
              : 0;
  return (
    <span className="artwork" aria-hidden="true">
      <i />
      <i />
      <i>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d={
              folder
                ? 'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 10h18'
                : drawings[icon]
            }
          />
        </svg>
        {!folder && !workshop && id !== 'calendar' && (
          <b>{title.split('.').pop()?.slice(0, 6).toUpperCase()}</b>
        )}
      </i>
    </span>
  );
}
