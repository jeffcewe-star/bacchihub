import './globals.css';

export const metadata = {
  title: 'Bacchi Syre Platform V3',
  description: 'CRM, events, schema, drift, arbetsordrar och kunskapsnav i samma plattform.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="sv">
      <body>{children}</body>
    </html>
  );
}
