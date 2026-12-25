/**
 * PendingOrderEditPanel
 *
 * TV-style right-column panel for editing a pending limit or stop order.
 * Shows price, quantity (with live USD equivalent), TP/SL toggles, order info,
 * and an insufficient-funds banner when the new cost exceeds available balance.
 * Replaces the TradingPanel in the right slot when the user clicks the pencil
 * icon on a pending order row in OrderAccountManagementPanel.
 */

import { guide } from '@/lib/guideAnchors';
import { useId, useState } from 'react';
import { X, TrendingUp, TrendingDown, ArrowLeftRight, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { leverageFor, usePaperStore } from '@/store/paperStore';
import { orderPreview } from '@/lib/orderMath';
import { bg, color, fontSize } from '@/lib/tokens';
import { fmtMktPrice } from '@/lib/utils';
import { Toggle } from '@/components/ui/Toggle';
import { NumericInput } from '@/components/ui/NumericInput';
import { FieldLabel } from '@/components/ui/FieldLabel';
import { WarningText } from '@/components/ui/WarningText';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function shortId(id: string): string {
  return id.length > 8 ? `…${id.slice(-8)}` : id;
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface PendingOrderEditPanelProps {
  orderId: string;
  onClose: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function PendingOrderEditPanel({ orderId, onClose }: PendingOrderEditPanelProps) {
  const priceInputId = useId();
  const order = usePaperStore((s) => s.pendingOrders.find((o) => o.id === orderId));
  const balance = usePaperStore((s) => s.balance);
  // The edit is re-priced at the symbol's current leverage (spot is 1×)
  const leverage = usePaperStore((s) => {
    const o = s.pendingOrders.find((x) => x.id === orderId);
    return !o || o.category === 'spot' ? 1 : leverageFor(s, o.symbol);
  });
  const coinFree = usePaperStore((s) => {
    const o = s.pendingOrders.find((x) => x.id === orderId);
    const coin = o?.symbol.replace(/USDT$/, '');
    return s.spotBalances.find((h) => h.coin === coin)?.free ?? 0;
  });
  const editPendingOrder = usePaperStore((s) => s.editPendingOrder);

  // ── Local state (initialised from the live order) ───────────────────────────
  const [priceInput, setPriceInput] = useState(() =>
    order ? fmtMktPrice(order.triggerPrice, { useGrouping: false }) : ''
  );
  // Qty mode: 'units' = enter base-asset qty; 'usd' = enter margin (USDT)
  const [qtyMode, setQtyMode] = useState<'units' | 'usd'>('units');
  const [qtyInput, setQtyInput] = useState(() => (order ? order.qty.toFixed(6) : ''));
  const [usdInput, setUsdInput] = useState(() => (order ? order.usdtAmount.toFixed(2) : ''));
  const [tpEnabled, setTpEnabled] = useState(() => !!order?.takeProfit);
  const [slEnabled, setSlEnabled] = useState(() => !!order?.stopLoss);
  const [tpInput, setTpInput] = useState(() =>
    order?.takeProfit ? fmtMktPrice(order.takeProfit, { useGrouping: false }) : ''
  );
  const [slInput, setSlInput] = useState(() =>
    order?.stopLoss ? fmtMktPrice(order.stopLoss, { useGrouping: false }) : ''
  );
  const [submitResult, setSubmitResult] = useState<'rejected' | null>(null);
  /** The server's reason when it refused the edit (e.g. Bybit's minimum size) */
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (!order) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center gap-2"
        style={{ background: bg.panel, color: color.muted, fontSize: fontSize.xs11 }}
      >
        <span>Order not found.</span>
        <button
          onClick={onClose}
          className="underline hover:text-white"
          style={{ fontSize: fontSize.xs11 }}
        >
          Close
        </button>
      </div>
    );
  }

  const activeOrder = order;

  // ── Derived ─────────────────────────────────────────────────────────────────
  const isBuy = activeOrder.side === 'buy';
  const typeLabel = activeOrder.type === 'limit' ? 'Limit' : 'Stop';
  const baseAsset = activeOrder.symbol.endsWith('USDT')
    ? activeOrder.symbol.slice(0, -4)
    : activeOrder.symbol;

  const newPrice = parseFloat(priceInput) || activeOrder.triggerPrice;

  // Resolve qty and margin based on active input mode
  const newQty =
    qtyMode === 'units'
      ? parseFloat(qtyInput) || order.qty
      : newPrice > 0 && leverage > 0
        ? ((parseFloat(usdInput) || activeOrder.usdtAmount) * leverage) / newPrice
        : activeOrder.qty;

  const newUsdtAmount =
    qtyMode === 'units'
      ? newPrice > 0 && leverage > 0
        ? (newQty * newPrice) / leverage
        : activeOrder.usdtAmount
      : parseFloat(usdInput) || activeOrder.usdtAmount;

  const usdEquivalent = newQty * newPrice; // notional trade value

  // What the order holds now (stored when it was placed) comes back before the new reserve is
  // taken: USDT for a perpetual order or a spot buy, coins for a spot sell.
  const spotSell = activeOrder.category === 'spot' && activeOrder.side === 'sell';
  const oldReserved = spotSell ? 0 : activeOrder.reserved;
  const scratchBalance = balance + oldReserved;
  // The same estimate the order form shows (lib/orderMath): perpetual IM + taker open and close
  // fee estimates, spot buy qty × price
  const newRequired = orderPreview({
    category: activeOrder.category,
    side: activeOrder.side,
    qty: newQty,
    price: newPrice,
    leverage,
    baseAsset,
  }).cost;
  const insufficientFunds = spotSell
    ? newQty > coinFree + activeOrder.reserved
    : newRequired > scratchBalance;

  const tpVal = parseFloat(tpInput) || null;
  const slVal = parseFloat(slInput) || null;

  // Direction-aware TP/SL warnings
  // Use the correct price reference name so stop orders don't say "limit price".
  const priceReferenceLabel = activeOrder.type === 'stop' ? 'stop price' : 'limit price';

  const tpWarning: string | null =
    tpEnabled && tpVal != null
      ? isBuy && tpVal <= newPrice
        ? `Take Profit must be above ${priceReferenceLabel} for a buy order.`
        : !isBuy && tpVal >= newPrice
          ? `Take Profit must be below ${priceReferenceLabel} for a sell order.`
          : null
      : null;

  const slWarning: string | null =
    slEnabled && slVal != null
      ? isBuy && slVal >= newPrice
        ? `Stop Loss must be below ${priceReferenceLabel} for a buy order.`
        : !isBuy && slVal <= newPrice
          ? `Stop Loss must be above ${priceReferenceLabel} for a sell order.`
          : null
      : null;

  // Confirm is disabled when: insufficient funds, a direction warning is active,
  // or a toggle is on but the parsed value is missing/zero (would silently remove the leg).
  const confirmDisabled = !!(
    insufficientFunds ||
    tpWarning ||
    slWarning ||
    (tpEnabled && !tpVal) ||
    (slEnabled && !slVal)
  );

  // Description line (TV-style)
  const descLabel = `${isBuy ? 'Buy' : 'Sell'} ${typeLabel} ${fmtMktPrice(newQty)} @ ${fmtMktPrice(activeOrder.triggerPrice)}`;

  // ── Handlers ────────────────────────────────────────────────────────────────
  function handleSwapMode() {
    if (qtyMode === 'units') {
      // Convert current units → USD margin
      const qty = parseFloat(qtyInput) || activeOrder.qty;
      const usd =
        newPrice > 0 && leverage > 0 ? (qty * newPrice) / leverage : activeOrder.usdtAmount;
      setUsdInput(usd.toFixed(2));
      setQtyMode('usd');
    } else {
      // Convert current USD margin → units
      const usd = parseFloat(usdInput) || activeOrder.usdtAmount;
      const qty = newPrice > 0 && leverage > 0 ? (usd * leverage) / newPrice : activeOrder.qty;
      setQtyInput(qty.toFixed(6));
      setQtyMode('units');
    }
  }

  async function handleConfirm() {
    if (confirmDisabled) return;
    setSubmitError(null);
    const { result, error } = await editPendingOrder(
      orderId,
      newPrice,
      newQty,
      tpEnabled && tpVal ? tpVal : null,
      slEnabled && slVal ? slVal : null
    );
    if (result === 'error') {
      // Refused or failed — nothing changed; keep the panel open and say why
      setSubmitError(error ?? 'The order could not be changed');
      return;
    }
    if (result === 'rejected') {
      setSubmitResult('rejected');
      // Close after a short delay so the user can see the rejection
      setTimeout(onClose, 1200);
    } else {
      onClose();
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div
      className="flex h-full w-full flex-col overflow-hidden"
      style={{
        background: bg.panel,
        borderLeft: `1px solid color-mix(in srgb, ${color.white} 6%, transparent)`,
      }}
    >
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div
        className="flex shrink-0 flex-col gap-0.5 border-b px-3 py-2.5"
        style={{ borderColor: `color-mix(in srgb, ${color.white} 7%, transparent)` }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white" style={{ fontSize: fontSize.sm }}>
              {order.symbol}
            </span>
            <span style={{ fontSize: fontSize.xs10, color: color.muted }}>
              order {shortId(orderId)}
            </span>
          </div>
          <button
            onClick={onClose}
            title="Discard and close"
            className="flex h-6 w-6 items-center justify-center rounded transition-colors hover:text-white"
            style={{ color: color.muted }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <div
          className="flex items-center gap-1.5"
          style={{ fontSize: fontSize.xs11, color: color.muted }}
        >
          {isBuy ? (
            <TrendingUp className="h-3 w-3" style={{ color: color.green }} />
          ) : (
            <TrendingDown className="h-3 w-3" style={{ color: color.red }} />
          )}
          <span style={{ color: isBuy ? color.green : color.red, fontWeight: 600 }}>
            {descLabel}
          </span>
        </div>
      </div>

      {/* ── Scrollable content ─────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col gap-0 overflow-y-auto">
        {/* ── Insufficient-funds banner ──────────────────────────────────── */}
        {(insufficientFunds || submitResult === 'rejected' || submitError) && (
          <div
            className="mx-3 mt-3 flex items-start gap-2 rounded p-2"
            style={{ background: `${color.red}18`, border: `1px solid ${color.red}44` }}
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: color.red }} />
            <p style={{ fontSize: fontSize.xs10, color: color.red }}>
              {submitError
                ? submitError
                : submitResult === 'rejected'
                  ? 'Order rejected — not enough funds.'
                  : spotSell
                    ? // A spot sell is limited by coins, not USDT
                      `Not enough ${baseAsset}. Required: ${fmtMktPrice(newQty)}, Available: ${fmtMktPrice(coinFree + activeOrder.reserved)}`
                    : `Not enough funds. Required: $${newRequired.toFixed(2)}, Available: $${scratchBalance.toFixed(2)}`}
            </p>
          </div>
        )}

        {/* ── Divider ───────────────────────────────────────────────────── */}
        <div className="px-3 pt-3">
          <hr style={{ borderColor: `color-mix(in srgb, ${color.white} 7%, transparent)` }} />
        </div>

        {/* ── Price ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-1 px-3 py-3">
          <FieldLabel as="label" htmlFor={priceInputId}>
            Price
          </FieldLabel>
          <NumericInput
            id={priceInputId}
            ariaLabel="Order price"
            anchor="order-edit.price"
            suffix="USDT"
            step={0.01}
            min={0}
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
          />
        </div>

        {/* ── Quantity (USD ↔ Units) ─────────────────────────────────────── */}
        <div className="flex flex-col gap-1 px-3 pb-3">
          <div className="mb-1 flex items-center justify-between">
            <FieldLabel>
              {qtyMode === 'units' ? `Quantity (${baseAsset})` : 'Amount (USD)'}
            </FieldLabel>
            <button
              type="button"
              onClick={handleSwapMode}
              title={`Switch to ${qtyMode === 'units' ? 'USD' : 'Units'}`}
              className="flex items-center gap-1 rounded px-1 py-0.5 transition-colors hover:text-white"
              style={{ fontSize: fontSize.xs10, color: color.muted }}
            >
              <ArrowLeftRight className="h-3 w-3" />
              {qtyMode === 'units' ? 'USD' : 'Units'}
            </button>
          </div>
          {qtyMode === 'units' ? (
            <NumericInput
              suffix={baseAsset}
              anchor="order-edit.qty"
              step="0.000001"
              min={0}
              value={qtyInput}
              borderColor={insufficientFunds ? color.red : undefined}
              onChange={(e) => setQtyInput(e.target.value)}
            />
          ) : (
            <NumericInput
              suffix="USD"
              step="0.01"
              min={0}
              value={usdInput}
              borderColor={insufficientFunds ? color.red : undefined}
              onChange={(e) => setUsdInput(e.target.value)}
            />
          )}
          <p className="mt-1" style={{ fontSize: fontSize.xs10, color: color.muted }}>
            ≈{' '}
            <span className="text-white/60">
              {qtyMode === 'units'
                ? `${usdEquivalent.toLocaleString(undefined, { maximumFractionDigits: 2 })} USD`
                : `${newQty.toLocaleString(undefined, { maximumFractionDigits: 6 })} ${baseAsset}`}
            </span>
          </p>
        </div>

        {/* ── Divider ───────────────────────────────────────────────────── */}
        <div className="px-3">
          <hr style={{ borderColor: `color-mix(in srgb, ${color.white} 7%, transparent)` }} />
        </div>

        {/* ── Exits section ─────────────────────────────────────────────── */}
        <div className="flex flex-col gap-2 px-3 py-3">
          <FieldLabel>Exits</FieldLabel>

          {/* Take Profit */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Toggle
                checked={tpEnabled}
                onChange={setTpEnabled}
                label="Enable take profit"
                anchor="order-edit.tp.enable"
              />
              <span style={{ fontSize: fontSize.xs, color: tpEnabled ? color.white : color.muted }}>
                Take profit, price
              </span>
            </div>
            {tpEnabled && (
              <NumericInput
                suffix="TP"
                anchor="order-edit.tp.price"
                suffixColor={`${color.green}b3`}
                borderColor={tpWarning ? color.red : `${color.green}60`}
                suffixPadding="pr-12"
                step={0.01}
                min={0}
                value={tpInput}
                onChange={(e) => setTpInput(e.target.value)}
              />
            )}
            {tpWarning && <WarningText>{tpWarning}</WarningText>}
          </div>

          {/* Stop Loss */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Toggle
                checked={slEnabled}
                onChange={setSlEnabled}
                label="Enable stop loss"
                anchor="order-edit.sl.enable"
              />
              <span style={{ fontSize: fontSize.xs, color: slEnabled ? color.white : color.muted }}>
                Stop loss, price
              </span>
            </div>
            {slEnabled && (
              <NumericInput
                suffix="SL"
                anchor="order-edit.sl.price"
                suffixColor={`${color.red}b3`}
                borderColor={slWarning ? color.red : `${color.red}60`}
                suffixPadding="pr-12"
                step={0.01}
                min={0}
                value={slInput}
                onChange={(e) => setSlInput(e.target.value)}
              />
            )}
            {slWarning && <WarningText>{slWarning}</WarningText>}
          </div>
        </div>

        {/* ── Divider ───────────────────────────────────────────────────── */}
        <div className="px-3">
          <hr style={{ borderColor: `color-mix(in srgb, ${color.white} 7%, transparent)` }} />
        </div>

        {/* ── Order info ────────────────────────────────────────────────── */}
        <div
          className="mx-3 my-3 rounded-md border border-white/6 p-2.5"
          style={{ background: bg.page }}
        >
          <FieldLabel as="p" className="mb-2">
            Order info
          </FieldLabel>
          {(
            [
              // Spot has no leverage: no word a beginner hasn't met
              ...(activeOrder.category === 'spot'
                ? []
                : [{ label: 'Leverage', value: `1:${leverage}` }]),
              {
                label: 'Trade value',
                value: `${usdEquivalent.toLocaleString(undefined, { maximumFractionDigits: 2 })} USD`,
              },
              { label: 'Margin (reserved)', value: `$${newUsdtAmount.toFixed(2)} USD` },
            ] as { label: string; value: string }[]
          ).map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between py-0.5">
              <span style={{ fontSize: fontSize.xs10, color: color.muted }}>{label}</span>
              <span
                className="tabular-nums"
                style={{ fontSize: fontSize.xs10, color: color.white }}
              >
                {value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Footer: Confirm / Discard ─────────────────────────────────────── */}
      <div
        className="flex shrink-0 flex-col gap-2 border-t px-3 py-3"
        style={{ borderColor: `color-mix(in srgb, ${color.white} 7%, transparent)` }}
      >
        <motion.button
          onClick={handleConfirm}
          {...guide('order-edit.confirm')}
          disabled={confirmDisabled}
          whileTap={!confirmDisabled ? { scale: 0.97 } : {}}
          className="w-full rounded py-2 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          style={{ background: 'rgba(105,91,236,0.85)', fontSize: fontSize.xs }}
        >
          Confirm
        </motion.button>
        <motion.button
          onClick={onClose}
          whileTap={{ scale: 0.97 }}
          className="w-full rounded py-2 text-sm font-semibold transition-colors hover:text-white"
          style={{
            background: `color-mix(in srgb, ${color.white} 5%, transparent)`,
            color: color.muted,
            fontSize: fontSize.xs,
            border: `1px solid color-mix(in srgb, ${color.white} 8%, transparent)`,
          }}
        >
          Discard
        </motion.button>
      </div>
    </div>
  );
}
