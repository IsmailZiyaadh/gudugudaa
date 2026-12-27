const paths = {
  pin: <><path d="M12 21.5s7-6.2 7-11.7a7 7 0 1 0-14 0c0 5.500 7 11.700 7 11.700Z" /><circle cx="12" cy="9.800" r="2.500" /></>,
  bill: <><path d="M5.500 3v18l2.200-1.500L9.800 21l2.200-1.500 2.200 1.500 2.100-1.500 2.200 1.500V3Z" /><path d="M9 8h6M9 12h6" /></>,
  glass: <><path d="M6 8h12l-1.400 13H7.400L6 8Z" /><path d="M6.600 13h10.800M12 8l1.600-5.500H17" /></>,
  book: <><path d="M12 6.500C10.200 5 7.500 4.500 3.500 4.500v14c4 0 6.700.5 8.500 2 1.800-1.500 4.500-2 8.500-2v-14c-4 0-6.700.5-8.500 2Z" /><path d="M12 6.500v14" /></>,
  camera: <><path d="M3.500 8h4l1.700-2.800h5.600L16.500 8h4v11.500h-17Z" /><circle cx="12" cy="13.300" r="3.300" /></>,
  clock: <><circle cx="12" cy="12" r="8.800" /><path d="M12 7v5.300l3.300 2" /></>,
  up: <path d="M12 20V4.500M5.500 11 12 4.500l6.500 6.500" />,
  go: <path d="M4 12h15.500M13 5.500l6.500 6.500-6.500 6.500" />,
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden>{paths[name]}</svg>;
}
