const paths = {
  trophy: "M7 3h10v5a5 5 0 0 1-10 0zM7 5H3v2a5 5 0 0 0 5 5m9-7h4v2a5 5 0 0 1-5 5m-4 1v5m-4 3h8m-6-3h4",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  home: "M3 10 12 3l9 7v10H15v-6H9v6H3z",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  help: "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M9 9a3 3 0 1 1 5 2.3q-2 1-2 2.5M12 17h.01",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "m5 5 14 14M5 19 19 5",
  zoom: "M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5",
  next: "M3 12h18m-7-7 7 7-7 7",
  external: "M5 19 19 5M6 5h13v13",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  star: "m12 2 3.1 6.5 7.1 1-5.1 5 1.2 7-6.3-3.3-6.3 3.3 1.2-7-5.1-5 7.1-1Z",
  bolt: "M14 2 4 14h7l-1 8 10-13h-7Z",
  cards: "m6 19-2 .4L1.8 6l8-1.5M7 3l11-1 2 16-11 1z",
  plus: "M5 12h14M12 5v14",
  shield: "m12 2 8 3v6q0 7-8 11-8-4-8-11V5ZM8 11l3 3 5-5",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
