import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const domain = process.env['PUBLIC_DOMAIN'] ?? 'localhost';

const config: NextConfig = {
    output: 'standalone',
    // the dev server blocks hot reload from hosts it does not know
    allowedDevOrigins: [domain, `*.${domain}`],
};

export default withNextIntl(config);
