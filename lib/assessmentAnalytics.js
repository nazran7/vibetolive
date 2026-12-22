export function trackAssessmentEvent(event) {
	// Only interaction names are sent; never send answers or the report.
	if (typeof window === 'undefined' || !['readiness_start', 'readiness_complete', 'readiness_download', 'readiness_share', 'readiness_review_click'].includes(event)) return;
	window.dataLayer ||= [];
	function gtag() { window.dataLayer.push(arguments); }
	gtag('event', event);
}
