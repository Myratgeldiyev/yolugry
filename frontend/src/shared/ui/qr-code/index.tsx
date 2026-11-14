/** QR code of the site address, for the "open on your phone" block. */
export const QRCodes = () => (
  // eslint-disable-next-line @next/next/no-img-element -- static SVG from /qr.svg
  <img
    src="/qr.svg"
    alt="QR code"
    className="w-[150px] h-[150px]"
    width={150}
    height={150}
    loading="lazy"
  />
);
