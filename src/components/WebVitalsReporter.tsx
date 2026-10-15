'use client';
import { useReportWebVitals } from 'next/web-vitals';

export default function WebVitalsReporter() {
  useReportWebVitals(metric => {
    if (process.env.NODE_ENV !== 'production' || ['localhost', '127.0.0.1'].includes(location.hostname)) return;
    const analytics = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
    analytics?.('event', metric.name, { value: metric.name === 'CLS' ? Math.round(metric.value * 1000) : Math.round(metric.value),
      metric_value: metric.value, metric_id: metric.id, metric_rating: metric.rating, non_interaction: true });
  });
  return null;
}
