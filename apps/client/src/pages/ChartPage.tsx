import { SeoHead } from '@/components/SeoHead';
import { PAGE_SEO } from '@/lib/seo';
import { useTourProgress } from '@/guide/useTourProgress';
import { TradingSoundProvider } from '@/hooks/TradingSoundContext';
import { DashboardInner } from './DashboardPage';

export function ChartPage() {
  // The same dashboard as /dashboard: a signed-in learner's lesson progress is read and saved here
  // too (signed out, the hook calls nothing)
  useTourProgress();
  return (
    <>
      <SeoHead {...PAGE_SEO.chart} />
      <TradingSoundProvider>
        <DashboardInner />
      </TradingSoundProvider>
    </>
  );
}
