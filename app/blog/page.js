import BlogCard from "@/components/blog/card";
import { defaultLocale, getDictionary } from "@/lib/i18n";
import { getPaginatedPosts } from "@/lib/blog";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo/site";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";

const getArchivePage = cache((value) => {
	if (value !== undefined && (typeof value !== 'string' || !/^[1-9][0-9]*$/.test(value))) {
		notFound();
	}

	const page = value === undefined ? 1 : Number(value);
	const archive = getPaginatedPosts(page, 6);
	if (page > 1 && page > archive.pages) notFound();
	if (value === '1') permanentRedirect('/blog');

	return archive;
});

function archiveHref(page) {
	return page === 1 ? '/blog' : `/blog?page=${page}`;
}

export async function generateMetadata({ searchParams }) {
	const { page } = getArchivePage(searchParams?.page);
	const langName = defaultLocale;
	const dict = await getDictionary(langName);

	return buildPageMetadata({
		locale: langName,
		path: archiveHref(page),
		title: `${dict.Blog.title}${page > 1 ? ` - Page ${page}` : ''} | VibeToLive.dev`,
		description: page > 1 ? `Page ${page} of the VibeToLive.dev resource archive. ${dict.Blog.description}.` : dict.Blog.description,
		localized: false,
	});
}

export default async function Page({ searchParams }) {
	const langName = defaultLocale;
	const dict = await getDictionary(langName);

	const { posts, page, pages: totalPages } = getArchivePage(searchParams?.page);

	return (
		<main className="container mx-auto px-4 md:px-8 py-12">
			{/* Header */}
			<div className="mb-12 text-center">
				<h1 className="text-4xl md:text-5xl font-bold mb-4 text-base-content">
					{dict.Blog.title}{page > 1 ? ` - Page ${page}` : ''}
				</h1>
				<p className="text-lg text-base-content/70 max-w-2xl mx-auto">
					{dict["Blog"]["description"] || "Discover our latest articles and insights"}
				</p>
			</div>

			{/* Blog Grid - Dribbble style */}
			<section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
				{posts.map(({ slug, title, excerpt, coverImage, categories, tags, publishedAt }) => (
					<BlogCard
						key={slug}
						lang={langName}
						item={{ slug, title, excerpt, coverImage, categories, tags, publishedAt }}
					/>
				))}
			</section>

			{/* Pagination */}
			{totalPages > 1 && (
				<nav aria-label="Blog pages" className="flex flex-wrap justify-center gap-2">
					{Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
						<Link
							key={p}
							href={archiveHref(p)}
							aria-current={p === page ? 'page' : undefined}
							aria-label={`Page ${p}`}
							className={`px-4 py-2 rounded-lg transition-colors ${
								p === page 
									? "bg-primary text-primary-content font-semibold" 
									: "bg-base-200 text-base-content hover:bg-base-300"
							}`}
						>
							{p}
						</Link>
					))}
				</nav>
			)}
		</main>
	);
}
