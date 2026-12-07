import React, { useMemo, useState } from 'react';
import { KdsStatus, KdsTicket } from '../types';

interface KdsLiveViewProps {
  tickets: KdsTicket[];
  onAdvanceTicketStatus: (tableOrderNumber: string, nextStatus: KdsStatus) => void;
  onToggleItemReady: (tableOrderNumber: string, menuItemId: string) => void;
  onOpenOrderInPos: (tableOrderNumber: string) => void;
}

const STATIONS = [
  'All Stations',
  'Tandoor Station',
  "Chef's Choice",
  'Dum Specialist',
  'Pantry Section',
  'Cold Beverage Bar',
];

export const KdsLiveView: React.FC<KdsLiveViewProps> = ({
  tickets,
  onAdvanceTicketStatus,
  onToggleItemReady,
  onOpenOrderInPos,
}) => {
  const [stationFilter, setStationFilter] = useState<string>('All Stations');
  const [showServed, setShowServed] = useState<boolean>(true);

  const visibleTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      if (!showServed && ticket.status === 'served') return false;
      if (stationFilter === 'All Stations') return true;
      return ticket.items.some((item) => item.station === stationFilter);
    });
  }, [tickets, stationFilter, showServed]);

  const counts = useMemo(() => {
    const queued = tickets.filter((t) => t.status === 'queued').length;
    const preparing = tickets.filter((t) => t.status === 'preparing').length;
    const ready = tickets.filter((t) => t.status === 'ready').length;
    const served = tickets.filter((t) => t.status === 'served').length;
    return { queued, preparing, ready, served };
  }, [tickets]);

  const statusMeta = (status: KdsStatus) => {
    switch (status) {
      case 'queued':
        return {
          label: 'Queued',
          badgeClass: 'bg-surface-container-highest text-on-surface',
          nextLabel: 'Start Prep',
          nextStatus: 'preparing' as KdsStatus,
        };
      case 'preparing':
        return {
          label: 'Preparing',
          badgeClass: 'bg-tertiary-fixed text-on-tertiary-fixed',
          nextLabel: 'Mark Ready',
          nextStatus: 'ready' as KdsStatus,
        };
      case 'ready':
        return {
          label: 'Ready at Pass',
          badgeClass: 'bg-emerald-100 text-emerald-800',
          nextLabel: 'Mark Served',
          nextStatus: 'served' as KdsStatus,
        };
      case 'served':
        return {
          label: 'Served',
          badgeClass: 'bg-primary-fixed text-on-primary-fixed',
          nextLabel: null,
          nextStatus: null,
        };
    }
  };

  return (
    <main className="max-w-7xl mx-auto w-full px-4 lg:px-6 py-4 pb-28 lg:pb-12 space-y-4">
      {/* Header & Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-on-surface">
            Kitchen Display System (KDS)
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant">
            Live KOT preparation queue synced across kitchen stations
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowServed((s) => !s)}
          className={`px-3 py-2 rounded-xl border font-display text-xs font-semibold transition-colors cursor-pointer ${
            showServed
              ? 'bg-surface-container border-outline-variant text-on-surface'
              : 'bg-primary text-on-primary border-primary'
          }`}
        >
          {showServed ? 'Showing Served Tickets' : 'Active Prep Only'}
        </button>
      </div>

      {/* 4-Column KDS Summary Bar */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-3">
          <div className="text-xs text-secondary font-display font-semibold">Queued KOTs</div>
          <div className="font-display text-2xl font-bold text-on-surface tabular-nums mt-0.5">
            {counts.queued}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-3">
          <div className="text-xs text-secondary font-display font-semibold">In Preparation</div>
          <div className="font-display text-2xl font-bold text-tertiary tabular-nums mt-0.5">
            {counts.preparing}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-3">
          <div className="text-xs text-secondary font-display font-semibold">Ready at Pass</div>
          <div className="font-display text-2xl font-bold text-emerald-700 tabular-nums mt-0.5">
            {counts.ready}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-3">
          <div className="text-xs text-secondary font-display font-semibold">Served Today</div>
          <div className="font-display text-2xl font-bold text-primary tabular-nums mt-0.5">
            {counts.served}
          </div>
        </div>
      </section>

      {/* Station Filter Chips */}
      <nav aria-label="Kitchen Stations" className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5">
        {STATIONS.map((station) => {
          const active = stationFilter === station;
          return (
            <button
              key={station}
              type="button"
              onClick={() => setStationFilter(station)}
              className={`px-3.5 py-2 rounded-xl font-display text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                active
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              {station}
            </button>
          );
        })}
      </nav>

      {/* Tickets Grid */}
      {visibleTickets.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-10 text-center">
          <span className="material-symbols-outlined text-4xl text-secondary/60">soup_kitchen</span>
          <h2 className="font-display text-lg font-semibold text-on-surface mt-2">
            No Kitchen Tickets in Queue
          </h2>
          <p className="text-xs text-secondary mt-1">
            Orders sent from POS will appear here immediately for kitchen prep.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {visibleTickets.map((ticket) => {
            const meta = statusMeta(ticket.status);
            const filteredLines =
              stationFilter === 'All Stations'
                ? ticket.items
                : ticket.items.filter((i) => i.station === stationFilter);

            return (
              <article
                key={ticket.id}
                className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  {/* Ticket Header */}
                  <div className="bg-surface-container-low px-4 py-3 border-b border-outline-variant/70 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-bold text-on-surface">
                          Order #{ticket.orderNumber}
                        </span>
                        <span className="text-xs text-secondary">· {ticket.tableLabel}</span>
                      </div>
                      <div className="text-[11px] text-secondary mt-0.5 tabular-nums">
                        {ticket.orderType} · KOT {ticket.kotTime} · {ticket.elapsedMinutes}m elapsed
                      </div>
                    </div>

                    <span
                      className={`font-display text-[11px] font-bold px-2.5 py-1 rounded-lg whitespace-nowrap ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>

                  {/* Line Items Checklist */}
                  <ul className="divide-y divide-surface-container-high/60 px-4 py-2">
                    {filteredLines.map((line) => (
                      <li key={line.menuItemId} className="py-2.5">
                        <button
                          type="button"
                          onClick={() => onToggleItemReady(ticket.orderNumber, line.menuItemId)}
                          className="w-full flex items-start justify-between gap-2 text-left group cursor-pointer"
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span
                              className={`material-symbols-outlined text-[20px] mt-0.5 shrink-0 ${
                                line.ready || ticket.status === 'served'
                                  ? 'text-emerald-600 material-symbols-filled'
                                  : 'text-secondary group-hover:text-primary'
                              }`}
                            >
                              {line.ready || ticket.status === 'served'
                                ? 'check_box'
                                : 'check_box_outline_blank'}
                            </span>
                            <div className="min-w-0">
                              <div
                                className={`font-display text-sm font-semibold ${
                                  line.ready || ticket.status === 'served'
                                    ? 'line-through text-secondary'
                                    : 'text-on-surface'
                                }`}
                              >
                                <span className="tabular-nums mr-1.5 text-primary">
                                  {line.quantity}×
                                </span>
                                {line.name}
                              </div>
                              <div className="text-[11px] text-secondary mt-0.5">
                                {line.station}
                                {line.note ? ` · ${line.note}` : ''}
                              </div>
                            </div>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Footer Actions */}
                <div className="px-4 py-3 bg-surface-container-low/60 border-t border-outline-variant/60 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenOrderInPos(ticket.orderNumber)}
                    className="font-display text-xs font-semibold text-secondary hover:text-primary px-2.5 py-1.5 rounded-lg hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    Open in POS
                  </button>

                  {meta.nextLabel && meta.nextStatus ? (
                    <button
                      type="button"
                      onClick={() => onAdvanceTicketStatus(ticket.orderNumber, meta.nextStatus!)}
                      className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-display text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
                    >
                      {meta.nextLabel}
                    </button>
                  ) : (
                    <span className="font-display text-xs font-bold text-emerald-700 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">done_all</span>
                      Completed
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};
