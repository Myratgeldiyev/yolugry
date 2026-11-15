// Paths outside /en, /tk and /ru have no language to speak, so this page
// says it in all three and links to each home page.
const TEXTS = [
  { locale: 'en', title: 'Page not found', home: 'Go to the home page' },
  { locale: 'tk', title: 'Sahypa tapylmady', home: 'Baş sahypa geç' },
  { locale: 'ru', title: 'Страница не найдена', home: 'На главную' },
];

export default function NotFound() {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: 'system-ui, sans-serif',
          display: 'grid',
          placeItems: 'center',
          minHeight: '100vh',
          margin: 0,
        }}
      >
        <main style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 56, margin: 0 }}>404</h1>
          {TEXTS.map(({ locale, title, home }) => (
            <p key={locale} lang={locale}>
              {title}. <a href={`/${locale}`}>{home}</a>
            </p>
          ))}
        </main>
      </body>
    </html>
  );
}
