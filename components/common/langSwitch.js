'use client';
import { usePathname } from 'next/navigation';
import { localeNames } from '@/lib/i18n';
import { getHrefForLocale, stripLocaleFromPath } from '@/lib/seo/site';

function setLanguageCookie(lang) {
	if (typeof document === 'undefined') return;
	// Set cookie to expire in 1 year
	const maxAge = 365 * 24 * 60 * 60;
	document.cookie = `NEXT_LOCALE=${lang}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export default function LangSwitch({ publicPath, lang }) {
	const pathname = usePathname();
	// Rewritten service pages have a different server pathname before hydration.
	const path = publicPath || stripLocaleFromPath(pathname).path;
	if (path === '/blog' || path.startsWith('/blog/') || path === '/production-review') return null;

	return (
		<div className='dropdown dropdown-end dropdown-hover z-[100]'>
			<div
				tabIndex={0}
				role='button'
				className='flex items-center justify-center md:bg-base-100 md:rounded-full w-15 md:w-[100px] h-5 text-sm md:h-8 md:shadow-sm md:hover:shadow-md transition-all'
			>
				{localeNames[lang]}
			</div>
			<ul
				tabIndex={0}
				className='dropdown-content menu bg-base-100 rounded-box z-[1] w-40 p-2 shadow'
			>
				{Object.keys(localeNames).map((key) => {
					const name = localeNames[key];
					return (
						<li key={key}>
							<a
								href={getHrefForLocale(path, key)}
								hrefLang={key}
								lang={key}
								aria-current={key === lang ? 'page' : undefined}
								title={`switch to ${name}`}
								className='cursor-pointer'
								onClick={() => setLanguageCookie(key)}
							>
								{name}
							</a>
						</li>
					);
				})}
			</ul>
		</div>
	);
}
