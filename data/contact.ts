/** Public contact details, shown in the CONTACT section and used by the MESSAGE form. */
export const contact = {
  email: "kzhangdevnz@gmail.com",
  /**
   * Web3Forms access key (https://web3forms.com). It is public by design: it can only send mail to
   * the inbox it was created for. While `null`, the form opens the visitor's email app instead.
   */
  web3formsKey: null as string | null,
  github: {
    href: "https://github.com/KeZhang-dev",
    display: "github.com/KeZhang-dev",
  },
  linkedin: {
    href: "https://www.linkedin.com/in/ke-z-a4739a319/",
    display: "linkedin.com/in/ke-z-a4739a319/",
  },
  location: "Christchurch, New Zealand",
} as const;

/**
 * Decoy strings for the LOCATION hover glitch. Purely cosmetic: nothing here is read from the
 * browser, and no geolocation or network request is involved.
 */
export const decoyLocations: readonly string[] = [
  "Tokyo, Japan",
  "Berlin, Germany",
  "New York, USA",
  "London, UK",
  "Sydney, Australia",
  "Reykjavik, Iceland",
  "Unknown Location",
  "ERROR://LOCATION",
  "51.5074° N / 0.1278° W",
  "35.6762° N / 139.6503° E",
  "LOCATION NOT FOUND",
  "0.0000° N / 0.0000° E",
  "NULL, UNDEFINED",
  "SIGNAL LOST",
];
