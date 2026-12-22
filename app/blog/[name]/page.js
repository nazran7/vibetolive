import { defaultLocale } from '@/lib/i18n';
import { notFound } from 'next/navigation';
import { buildPageMetadata, SITE_NAME, SITE_URL, getAbsoluteUrl } from '@/lib/seo/site';
import JsonLd from '@/components/seo/jsonLd';
import { breadcrumbSchema } from '@/lib/seo/schema';
import { getAllPosts, getPostBySlug } from '@/lib/blog';
import { formatPostDate } from '@/lib/formatPostDate';
import parse, { attributesToProps, domToReact } from 'html-react-parser';

function renderPostBody(html) {
	const options = {
		replace(node) {
			if (node.name === 'h1') {
				// Imported articles can contain their own title; the page header supplies the H1.
				return <h2 {...attributesToProps(node.attribs)}>{domToReact(node.children, options)}</h2>;
			}
		},
	};
	return parse(html, options);
}

// Posts are plain files in content/blog, so every page is prerendered at build time.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
	return getAllPosts().map((post) => ({ name: post.slug }));
}

export async function generateMetadata({ params }) {
	const langName = defaultLocale;
	const item = getPostBySlug(params?.name);

	if (!item) notFound();

	const keywords = item.tags || [];

	return buildPageMetadata({
		locale: langName,
		path: `/blog/${params?.name}`,
		title: `${item.metaTitle || item.title} | VibeToLive.dev`,
		description: item.metaDescription || item.excerpt,
		keywords,
		image: item.coverImage || '/og.png',
		type: 'article',
		localized: false,
	});
}

export default function Page({ params }) {
	const item = getPostBySlug(params?.name);

	if (!item) notFound();
	const path = `/blog/${item.slug}`;
	const url = getAbsoluteUrl(path);
	const image = item.coverImage || '/og.png';
	const article = {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		headline: item.title,
		description: item.metaDescription || item.excerpt,
		image: image.startsWith('http') ? image : `${SITE_URL}${image}`,
		datePublished: new Date(item.publishedAt).toISOString(),
		dateModified: new Date(item.updatedAt || item.publishedAt).toISOString(),
		author: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL },
		publisher: { '@id': `${SITE_URL}/#organization` },
		inLanguage: 'en',
	};

	return (
		<main className="w-full">
			<JsonLd data={[article, breadcrumbSchema({ items: [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: item.title, path }] })]} />
			{/* Hero Header Section - Dribbble Style */}
			<div className="relative w-full mb-12 overflow-hidden">
				{/* Background with theme color - extends fully behind title area and half behind image with curved edge */}
				<div className="absolute inset-0">
					{/* Full background for title area (right side) */}
					<div className="absolute inset-0 lg:left-1/2 bg-base-200"></div>
					{/* Curved background covering half of image area (left side) with smooth curved edge */}
					<div 
						className="absolute inset-0 lg:right-1/2 bg-base-200"
						style={{
							clipPath: 'polygon(0 0, 50% 0, 55% 10%, 52% 25%, 55% 50%, 52% 75%, 55% 90%, 50% 100%, 0 100%)',
						}}
					></div>
				</div>
				
				<div className="container mx-auto px-4 md:px-8 max-w-7xl relative z-10">
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-0 min-h-[400px] md:min-h-[500px] lg:min-h-[600px]">
						{/* Left Side - Featured Image */}
						{item.coverImage && (
							<div className="relative lg:pr-8 flex items-center justify-center lg:justify-start py-8 lg:py-12">
								<div className="relative w-full lg:w-auto lg:max-w-md z-10">
									<div className="rounded-2xl overflow-hidden shadow-2xl bg-base-100">
										<img
											src={item.coverImage}
											alt={item?.title}
											className="w-full h-auto object-cover"
										/>
									</div>
								</div>
							</div>
						)}

						{/* Right Side - Title and Meta Info */}
						<div className="flex flex-col justify-center py-8 lg:py-12 px-4 lg:px-8 bg-base-200 rounded-2xl lg:rounded-l-none lg:rounded-r-2xl relative z-10">
							{/* Categories */}
							{item.categories && item.categories.length > 0 && (
								<div className="flex flex-wrap gap-2 mb-6">
									{item.categories.map((cat, i) => (
										<span 
											key={i} 
											className="text-sm font-medium px-4 py-2 rounded-full bg-primary/10 text-primary"
										>
											{cat}
										</span>
									))}
								</div>
							)}

							{/* Title */}
							<h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 text-base-content leading-tight">
								{item.title}
							</h1>

							{/* Excerpt */}
							{item.excerpt && (
								<p className="text-base-content/80 text-lg leading-relaxed mb-6">
									{item.excerpt}
								</p>
							)}

							{/* Meta Info - No Author */}
							<div className="flex flex-wrap items-center gap-4 text-sm text-base-content/60">
								<time dateTime={item.publishedAt}>{formatPostDate(item.publishedAt)}</time>
								{item.updatedAt && new Date(item.updatedAt) > new Date(item.publishedAt) && <span>Updated <time dateTime={item.updatedAt}>{formatPostDate(item.updatedAt)}</time></span>}
								{item.tags && item.tags.length > 0 && (
									<div className="flex flex-wrap gap-2">
										{item.tags.map((tag, i) => (
											<span 
												key={i} 
												className="px-3 py-1 rounded-full bg-base-300 text-base-content/70"
											>
												{tag}
											</span>
										))}
									</div>
								)}
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Content Section */}
			<article className="container mx-auto px-4 md:px-8 py-8 max-w-5xl">
				<div className="space-y-12">
					{item.sections.map((section, sectionIndex) => (
						<section key={sectionIndex} className="space-y-6 min-w-0">
							{/* Sub Section Title */}
							{section.heading && (
								<h2 className="text-3xl md:text-4xl font-bold text-base-content">
									{section.heading}
								</h2>
							)}

							{/* Body HTML */}
							{section.html && (
								<div className="prose prose-lg max-w-none">
									<div className="post-body text-base-content">
										<div
											className="post-content prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none text-base-content"
										>
											{renderPostBody(section.html)}
										</div>
									</div>
								</div>
							)}

							{/* Images */}
							{section.images && section.images.length > 0 && (
								<div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
									{section.images.map((imageUrl, imageIndex) => (
										<div key={imageIndex} className="relative rounded-xl overflow-hidden shadow-lg">
											<img
												src={imageUrl}
												alt={section.heading || `Section ${sectionIndex + 1} Image ${imageIndex + 1}`}
												className="w-full h-auto object-cover"
											/>
										</div>
									))}
								</div>
							)}

							{/* YouTube Videos */}
							{section.videos && section.videos.length > 0 && (
								<div className="space-y-6 my-8">
									{section.videos.map((videoUrl, videoIndex) => {
										// Extract iframe src from embed code or use URL directly
										let iframeSrc = videoUrl;
										if (videoUrl.includes('<iframe')) {
											const srcMatch = videoUrl.match(/src=["']([^"']+)["']/);
											if (srcMatch) {
												iframeSrc = srcMatch[1];
											}
										} else if (videoUrl.includes('youtube.com/watch') || videoUrl.includes('youtu.be/')) {
											// Convert YouTube URL to embed URL
											const videoId = videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)?.[1];
											if (videoId) {
												iframeSrc = `https://www.youtube.com/embed/${videoId}`;
											}
										}

										return (
											<div key={videoIndex} className="relative w-full aspect-video rounded-xl overflow-hidden shadow-lg bg-base-200">
												<iframe
													src={iframeSrc}
													title={`Section ${sectionIndex + 1} Video ${videoIndex + 1}`}
													className="absolute inset-0 w-full h-full"
													allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
													allowFullScreen
												/>
											</div>
										);
									})}
								</div>
							)}

							{/* Divider between sections (except last) */}
							{sectionIndex < item.sections.length - 1 && (
								<div className="border-t border-base-300 my-8"></div>
							)}
						</section>
					))}
				</div>
			</article>
		</main>
	);
}
