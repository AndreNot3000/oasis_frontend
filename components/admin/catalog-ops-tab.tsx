'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Plus,
  Clock,
  Tag,
  Power,
  Search,
  CalendarOff,
  Loader2,
  Save,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';

const dayNames = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function CatalogOpsTab() {
  const [attractions, setAttractions] = useState<any[]>([]);
  const [pricingRules, setPricingRules] = useState<any[]>([]);
  const [operatingHours, setOperatingHours] = useState<any[]>([]);
  const [closures, setClosures] = useState<any[]>([]);
  const [attrSearch, setAttrSearch] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [savingDay, setSavingDay] = useState<number | null>(null);

  // Editable local copy of open/close times keyed by dayOfWeek
  const [hoursDraft, setHoursDraft] = useState<
    Record<number, { openTime: string; closeTime: string }>
  >({});

  // New Pricing Rule Form
  const [ruleName, setRuleName] = useState('');
  const [ruleAmountNgn, setRuleAmountNgn] = useState<number>(3500);
  const [ruleAttractionId, setRuleAttractionId] = useState<string>('');
  const [rulePlaysPerUnit, setRulePlaysPerUnit] = useState<string>('');
  const [ruleIsAdmission, setRuleIsAdmission] = useState<boolean>(false);

  // New Closure Form
  const [closureName, setClosureName] = useState('');
  const [closureStart, setClosureStart] = useState('');
  const [closureEnd, setClosureEnd] = useState('');

  // New Resource Form
  const [resAttractionId, setResAttractionId] = useState('');
  const [resName, setResName] = useState('');
  const [resCapacity, setResCapacity] = useState<number>(6);

  const [submittingForm, setSubmittingForm] = useState<
    'resource' | 'rule' | 'closure' | null
  >(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCatalogData = async () => {
    try {
      const [attrRes, rulesRes, hoursRes, closuresRes] = await Promise.all([
        apiClient<any[]>('/attractions'),
        apiClient<any[]>('/pricing-rules'),
        apiClient<any[]>('/scheduling/operating-hours'),
        apiClient<any[]>('/scheduling/closures'),
      ]);
      setAttractions(attrRes || []);
      setPricingRules(rulesRes || []);
      setOperatingHours(hoursRes || []);
      setClosures(closuresRes || []);

      const nextDraft: Record<number, { openTime: string; closeTime: string }> = {};
      (hoursRes || []).forEach((h) => {
        nextDraft[h.dayOfWeek] = {
          openTime: h.openTime || '09:00',
          closeTime: h.closeTime || '20:00',
        };
      });
      setHoursDraft(nextDraft);

      if (attrRes?.length && !resAttractionId) {
        setResAttractionId(attrRes[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Could not load catalog');
    }
  };

  useEffect(() => {
    loadCatalogData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleAttractionActive = async (attr: any) => {
    setError(null);
    setMessage(null);
    try {
      setTogglingId(attr.id);
      await apiClient(
        `/attractions/admin/${encodeURIComponent(attr.id)}/toggle-active`,
        {
          method: 'PATCH',
          body: JSON.stringify({ isActive: !attr.isActive }),
        },
      );
      setMessage(
        `${attr.name} is now ${!attr.isActive ? 'Active' : 'Paused'}.`,
      );
      await loadCatalogData();
    } catch (err: any) {
      setError(err.message || 'Could not toggle attraction status');
    } finally {
      setTogglingId(null);
    }
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resAttractionId || !resName.trim()) return;
    setError(null);
    setMessage(null);
    try {
      setSubmittingForm('resource');
      await apiClient('/resources/admin', {
        method: 'POST',
        body: JSON.stringify({
          attractionId: resAttractionId,
          name: resName.trim(),
          maxCapacity: Number(resCapacity),
        }),
      });
      setResName('');
      setMessage('Bookable physical unit added to attraction.');
      await loadCatalogData();
    } catch (err: any) {
      setError(err.message || 'Could not add resource');
    } finally {
      setSubmittingForm(null);
    }
  };

  const handleCreatePricingRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim() || ruleAmountNgn <= 0) return;
    setError(null);
    setMessage(null);
    try {
      setSubmittingForm('rule');
      await apiClient('/pricing-rules/admin', {
        method: 'POST',
        body: JSON.stringify({
          name: ruleName.trim(),
          amountMinor: Math.round(Number(ruleAmountNgn) * 100),
          attractionId: ruleIsAdmission ? undefined : ruleAttractionId || undefined,
          isAdmission: ruleIsAdmission,
          playsPerUnit: rulePlaysPerUnit ? Number(rulePlaysPerUnit) : null,
        }),
      });
      setRuleName('');
      setRulePlaysPerUnit('');
      setMessage('Pricing rule created and logged in AuditLog.');
      await loadCatalogData();
    } catch (err: any) {
      setError(err.message || 'Could not create pricing rule');
    } finally {
      setSubmittingForm(null);
    }
  };

  const handleUpdateDayHours = async (
    dayOfWeek: number,
    openTime: string,
    closeTime: string,
    isClosed: boolean,
  ) => {
    setError(null);
    setMessage(null);
    try {
      setSavingDay(dayOfWeek);
      await apiClient('/scheduling/admin/operating-hours', {
        method: 'POST',
        body: JSON.stringify({ dayOfWeek, openTime, closeTime, isClosed }),
      });
      setMessage(`Operating hours updated for ${dayNames[dayOfWeek]}.`);
      await loadCatalogData();
    } catch (err: any) {
      setError(err.message || 'Could not update operating hours');
    } finally {
      setSavingDay(null);
    }
  };

  const handleCreateClosure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!closureName.trim() || !closureStart || !closureEnd) return;
    setError(null);
    setMessage(null);
    try {
      setSubmittingForm('closure');
      await apiClient('/scheduling/admin/closures', {
        method: 'POST',
        body: JSON.stringify({
          name: closureName.trim(),
          startDate: closureStart,
          endDate: closureEnd,
          isFullPark: true,
        }),
      });
      setClosureName('');
      setClosureStart('');
      setClosureEnd('');
      setMessage('Maintenance / holiday closure scheduled.');
      await loadCatalogData();
    } catch (err: any) {
      setError(err.message || 'Could not schedule closure');
    } finally {
      setSubmittingForm(null);
    }
  };

  const filteredAttractions = attractions.filter((attr) => {
    if (!attrSearch.trim()) return true;
    const q = attrSearch.toLowerCase();
    return (
      attr.name?.toLowerCase().includes(q) ||
      attr.category?.name?.toLowerCase().includes(q) ||
      attr.accessModel?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {message && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Attractions & Bookable Units */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base sm:text-lg font-black text-white">
              Attractions &amp; Access Models ({attractions.length})
            </h2>
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={attrSearch}
                onChange={(e) => setAttrSearch(e.target.value)}
                placeholder="Filter attractions..."
                className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-oasis-cyan/60"
              />
            </div>
          </div>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {filteredAttractions.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#070b18] border border-white/[0.06] text-center text-xs text-slate-400">
                No attractions match &ldquo;{attrSearch}&rdquo;.
              </div>
            ) : (
              filteredAttractions.map((attr) => {
                const isActive = attr.isActive !== false;
                const busy = togglingId === attr.id;
                return (
                  <div
                    key={attr.id}
                    className="p-3.5 sm:p-4 rounded-xl bg-[#070b18] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[11px] font-bold text-oasis-cyan truncate">
                        {attr.category?.name} • {attr.accessModel}
                      </div>
                      <div className="font-bold text-sm text-white truncate">
                        {attr.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        Duration: {attr.sessionDurationMin} min • Max Players:{' '}
                        {attr.maxPlayers} • Units: {attr._count?.resources || 1}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleAttractionActive(attr)}
                      className={`self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors flex-shrink-0 disabled:opacity-60 ${
                        isActive
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25'
                          : 'bg-rose-500/15 text-rose-300 border-rose-500/40 hover:bg-rose-500/25'
                      }`}
                    >
                      {busy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Power className="w-3.5 h-3.5" />
                      )}
                      {isActive ? 'Active' : 'Paused'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <form
          onSubmit={handleAddResource}
          className="lg:col-span-4 p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-4"
        >
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-oasis-cyan" /> Add Bookable Physical Unit
          </h3>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Target Attraction
            </label>
            <select
              value={resAttractionId}
              onChange={(e) => setResAttractionId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
            >
              {attractions.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Resource / Machine Name *
            </label>
            <input
              type="text"
              required
              value={resName}
              onChange={(e) => setResName(e.target.value)}
              placeholder="e.g. VR Pod Eta / Sim Rig 6"
              className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white placeholder:text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Unit Capacity
            </label>
            <input
              type="number"
              min={1}
              value={resCapacity}
              onChange={(e) => setResCapacity(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
            />
          </div>
          <button
            type="submit"
            disabled={submittingForm === 'resource'}
            className="w-full h-10 rounded-xl font-black text-xs bg-oasis-purple hover:brightness-110 text-white transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            {submittingForm === 'resource' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Add Physical Unit
          </button>
        </form>
      </div>

      {/* Pricing Rules Configurator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-4">
          <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <Tag className="w-4 h-4 text-oasis-yellow" /> Active Pricing Rules (
            {pricingRules.length})
          </h3>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {pricingRules.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#070b18] border border-white/[0.06] text-center text-xs text-slate-400">
                No pricing rules configured yet.
              </div>
            ) : (
              pricingRules.map((r) => (
                <div
                  key={r.id}
                  className="p-3.5 rounded-xl bg-[#070b18] border border-white/[0.08] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">{r.name}</div>
                    <div className="text-slate-400 truncate">
                      {r.isAdmission
                        ? 'General Park Admission'
                        : r.attraction?.name || 'Activity'}
                      {r.playsPerUnit ? ` • Grants ${r.playsPerUnit} Plays` : ''}
                    </div>
                  </div>
                  <div className="font-black text-oasis-yellow text-sm tabular-nums whitespace-nowrap flex-shrink-0">
                    {formatCurrency(r.amountMinor, r.currency)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <form
          onSubmit={handleCreatePricingRule}
          className="lg:col-span-5 p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-3.5"
        >
          <h3 className="text-base font-black text-white">
            Create Configurable Pricing Rule
          </h3>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Rule Name *
            </label>
            <input
              type="text"
              required
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              placeholder="e.g. Weekend Teen Pass / 10-Play Pack"
              className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white placeholder:text-slate-500"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Price (NGN Major) *
              </label>
              <input
                type="number"
                min={100}
                required
                value={ruleAmountNgn}
                onChange={(e) => setRuleAmountNgn(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Plays Granted (Optional)
              </label>
              <input
                type="number"
                min={1}
                value={rulePlaysPerUnit}
                onChange={(e) => setRulePlaysPerUnit(e.target.value)}
                placeholder="Timed if empty"
                className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white placeholder:text-slate-500"
              />
            </div>
          </div>
          <label
            htmlFor="isAdmissionChk"
            className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none pt-1"
          >
            <input
              type="checkbox"
              id="isAdmissionChk"
              checked={ruleIsAdmission}
              onChange={(e) => setRuleIsAdmission(e.target.checked)}
              className="rounded border-white/20 bg-[#070b18]"
            />
            Is General Park Admission Tier?
          </label>
          {!ruleIsAdmission && (
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Link to Attraction
              </label>
              <select
                value={ruleAttractionId}
                onChange={(e) => setRuleAttractionId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
              >
                <option value="">Select Attraction...</option>
                {attractions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <button
            type="submit"
            disabled={submittingForm === 'rule'}
            className="w-full h-10 rounded-xl font-black text-xs bg-gradient-to-r from-oasis-coral to-oasis-orange text-slate-950 hover:brightness-110 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            {submittingForm === 'rule' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save Pricing Rule
          </button>
        </form>
      </div>

      {/* Operating Hours & Closures */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-4">
          <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-oasis-cyan" /> Weekly Operating Hours
            (Africa/Lagos)
          </h3>
          <div className="space-y-2.5">
            {operatingHours.map((h) => {
              const draft = hoursDraft[h.dayOfWeek] || {
                openTime: h.openTime,
                closeTime: h.closeTime,
              };
              const timesChanged =
                draft.openTime !== h.openTime || draft.closeTime !== h.closeTime;
              const isSaving = savingDay === h.dayOfWeek;

              return (
                <div
                  key={h.id}
                  className="p-3 rounded-xl bg-[#070b18] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                >
                  <div className="flex items-center justify-between sm:justify-start gap-3">
                    <span className="font-bold text-white w-24">
                      {dayNames[h.dayOfWeek]}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                        h.isClosed
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                      }`}
                    >
                      {h.isClosed ? 'Closed' : 'Open'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!h.isClosed && (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="time"
                          value={draft.openTime}
                          onChange={(e) =>
                            setHoursDraft((prev) => ({
                              ...prev,
                              [h.dayOfWeek]: { ...draft, openTime: e.target.value },
                            }))
                          }
                          className="h-8 px-2 rounded-lg bg-[#0c1328] border border-white/10 text-xs font-mono text-oasis-cyan"
                        />
                        <span className="text-slate-500">–</span>
                        <input
                          type="time"
                          value={draft.closeTime}
                          onChange={(e) =>
                            setHoursDraft((prev) => ({
                              ...prev,
                              [h.dayOfWeek]: { ...draft, closeTime: e.target.value },
                            }))
                          }
                          className="h-8 px-2 rounded-lg bg-[#0c1328] border border-white/10 text-xs font-mono text-oasis-cyan"
                        />
                        {timesChanged && (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() =>
                              handleUpdateDayHours(
                                h.dayOfWeek,
                                draft.openTime,
                                draft.closeTime,
                                false,
                              )
                            }
                            className="h-8 px-2.5 rounded-lg bg-oasis-cyan/20 text-oasis-cyan border border-oasis-cyan/40 font-bold inline-flex items-center gap-1"
                          >
                            <Save className="w-3 h-3" /> Save
                          </button>
                        )}
                      </div>
                    )}
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() =>
                        handleUpdateDayHours(
                          h.dayOfWeek,
                          draft.openTime,
                          draft.closeTime,
                          !h.isClosed,
                        )
                      }
                      className="h-8 px-2.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white font-semibold"
                    >
                      {h.isClosed ? 'Re-Open' : 'Mark Closed'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleCreateClosure}
            className="p-4 sm:p-6 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-3.5"
          >
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <CalendarOff className="w-4 h-4 text-oasis-coral" />
              Schedule Maintenance / Holiday Closure
            </h3>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Closure Reason *
              </label>
              <input
                type="text"
                required
                value={closureName}
                onChange={(e) => setClosureName(e.target.value)}
                placeholder="e.g. Annual Safety Inspection"
                className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white placeholder:text-slate-500"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Start Date *
                </label>
                <input
                  type="date"
                  required
                  value={closureStart}
                  onChange={(e) => setClosureStart(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  End Date *
                </label>
                <input
                  type="date"
                  required
                  value={closureEnd}
                  onChange={(e) => setClosureEnd(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#070b18] border border-white/10 text-xs text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submittingForm === 'closure'}
              className="w-full h-10 rounded-xl font-black text-xs bg-oasis-purple hover:brightness-110 text-white transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              {submittingForm === 'closure' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Schedule Park Closure
            </button>
          </form>

          {/* Scheduled Closures List */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0c1328]/90 border border-white/10 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Scheduled Closures ({closures.length})
            </h4>
            {closures.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#070b18] border border-white/[0.06] text-xs text-slate-400 text-center">
                No upcoming full-park closures scheduled.
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {closures.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-[#070b18] border border-white/[0.08] flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-bold text-white truncate">{c.name}</span>
                    <span className="font-mono text-[11px] text-oasis-coral whitespace-nowrap flex-shrink-0">
                      {new Date(c.startDate).toLocaleDateString()} –{' '}
                      {new Date(c.endDate).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
