import { SITE_URL } from '@/shared/config/env';
import { MetadataRoute } from 'next';

import fs from 'fs';
import path from 'path';

// generates sitemap.xml on server-side on build-time
export default function sitemap(config): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;

  const locales = ['en', 'tk', 'ru'];

  const routes = [];

  const excludeRoutes = [
    'chat',
    'check-qrcode-query-params',
    'add-driver-trip',
    'add-trip',
    'parameter',
    'user',
    'messages',
  ];

  const checkIfPageExists = (directory) => {
    return fs.existsSync(path.join(directory, 'page.tsx'));
  };

  const addRouteList = (path, locale) => {
    fs.readdirSync(path).map((folder) => {
      if (
        fs.lstatSync(`${path}/${folder}`).isDirectory() &&
        checkIfPageExists(`${path}/${folder}`)
      ) {
        if (folder !== '[locale]' && folder.startsWith('[')) return;

        const languages = {};
        locales.forEach((e) => {
          if (e === locale) return;
          languages[e] = `${baseUrl}/${e}/${folder}`;
        });

        if (!folder.startsWith('[') && !excludeRoutes.includes(folder))
          routes.push({
            url: `${baseUrl}/${locale}/${folder}`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.7,
            alternates: {
              languages,
            },
          });

        addRouteList(`${path}/${folder}`, locale);
      }
    });
  };

  for (const locale of locales) {
    addRouteList('src/app', locale);
  }

  return routes;
}
