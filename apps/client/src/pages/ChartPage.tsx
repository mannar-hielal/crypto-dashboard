import { SeoHead } from '@/components/SeoHead';
import { useTourProgress } from '@/guide/useTourProgress';
import { TradingSoundProvider } from '@/hooks/TradingSoundContext';
import { DashboardInner } from './DashboardPage';

export function ChartPage() {
  // The same dashboard as /dashboard: a signed-in learner's lesson progress is read and saved here
  // too (signed out, the hook calls nothing)
  useTourProgress();
  return (
    <>
      <SeoHead
        title="Live Crypto Chart — Free, No Signup Required"
        description="Live BTC, ETH, SOL and more crypto charts with indicators and drawing tools — free, no signup. Paper trading with a free account."
        path="/chart"
      />
      <TradingSoundProvider>
        <DashboardInner />
      </TradingSoundProvider>
    </>
  );
}
