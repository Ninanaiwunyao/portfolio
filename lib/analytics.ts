/** Custom analytics events (PRD 6.1). Wired to Vercel Analytics in phase 4. */
export type AnalyticsEvent =
  'cta_email_click' | 'email_copy' | 'cv_download' | 'github_click' | 'demo_click';

export function track(event: AnalyticsEvent, props?: Record<string, string>): void {
  // Phase 1: no-op. Phase 4 replaces this with `track` from @vercel/analytics.
  void event;
  void props;
}
