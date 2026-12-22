import { renderSitemapIndex, xmlResponse } from '@/lib/seo/sitemaps';

export const dynamic = 'force-static';

export function GET() {
	return xmlResponse(renderSitemapIndex());
}
