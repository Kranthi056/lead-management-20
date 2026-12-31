import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Building2,
  Lock,
  Map as MapIcon,
  MapPin,
  RefreshCw,
  Table2,
} from 'lucide-react';
import { STATUS_NAMES } from '@/src/lib/config';
import type { UserRole } from '@/src/lib/roles';
import { stateAnalysisApi, type StateAnalysisData } from '@/src/services/stateAnalysisApi';
import { IndiaStateMap } from '@/src/components/state/IndiaStateMap';
import { cn, today } from '@/src/lib/utils';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { FieldLabel, Input, SelectNative } from '@/src/components/ui/input';

const TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '10px',
  boxShadow: '0 8px 24px rgba(15,23,42,0.1)',
  fontSize: '12px',
  color: '#0f172a',
};

interface StateAnalysisPageProps {
  role: UserRole;
  onOpenLead?: (leadId: string) => void;
}

export function StateAnalysisPage({ role, onOpenLead }: StateAnalysisPageProps) {
  const [dimension, setDimension] = React.useState<'lead' | 'institution'>('lead');
  const [viewMode, setViewMode] = React.useState<'map' | 'table'>('map');
  const [period, setPeriod] = React.useState('all');
  const [customFrom, setCustomFrom] = React.useState(today());
  const [customTo, setCustomTo] = React.useState(today());
  const [leadStateFilter, setLeadStateFilter] = React.useState('');
  const [instStateFilter, setInstStateFilter] = React.useState('');
  const [cityFilter, setCityFilter] = React.useState('');
  const [districtFilter, setDistrictFilter] = React.useState('');
  const [productFilter, setProductFilter] = React.useState('');
  const [campaignFilter, setCampaignFilter] = React.useState('');
  const [sourceFilter, setSourceFilter] = React.useState('');
  const [employeeFilter, setEmployeeFilter] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('');
  const [trendMode, setTrendMode] = React.useState<'monthly' | 'daily'>('monthly');

  const [data, setData] = React.useState<StateAnalysisData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [forbidden, setForbidden] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError('');
    setForbidden(false);
    try {
      const res = await stateAnalysisApi.get({
        dimension,
        period,
        from: period === 'custom' ? customFrom : undefined,
        to: period === 'custom' ? customTo : undefined,
        leadState: leadStateFilter || undefined,
        institutionState: instStateFilter || undefined,
        city: cityFilter || undefined,
        district: districtFilter || undefined,
        product: productFilter || undefined,
        campaign: campaignFilter || undefined,
        source: sourceFilter || undefined,
        employee: employeeFilter || undefined,
        role: roleFilter || undefined,
        status: statusFilter || undefined,
      });
      setData(res);
    } catch (e) {
      const msg = (e as Error).message || 'Could not load state-wise analysis.';
      if (/permission|forbidden|403/i.test(msg)) setForbidden(true);
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [
    dimension,
    period,
    customFrom,
    customTo,
    leadStateFilter,
    instStateFilter,
    cityFilter,
    districtFilter,
    productFilter,
    campaignFilter,
    sourceFilter,
    employeeFilter,
    roleFilter,
    statusFilter,
  ]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const activeSelectedState = dimension === 'lead' ? leadStateFilter : instStateFilter;
  const handleSelectState = (stateName: string) => {
    if (dimension === 'lead') setLeadStateFilter(stateName);
    else setInstStateFilter(stateName);
  };

  const resetFilters = () => {
    setPeriod('all');
    setLeadStateFilter('');
    setInstStateFilter('');
    setCityFilter('');
    setDistrictFilter('');
    setProductFilter('');
    setCampaignFilter('');
    setSourceFilter('');
    setEmployeeFilter('');
    setRoleFilter('');
    setStatusFilter('');
  };

  if (forbidden) {
    return (
      <Card className="max-w-lg mx-auto my-12">
        <CardContent className="p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900">State-wise Analysis Restricted</h2>
          <p className="text-sm text-slate-500">
            Super Admin has disabled <strong>View state-wise analysis</strong> for your account.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            State-wise Analysis
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Strictly separates <strong>Lead State</strong> and <strong>Institution State</strong>. Missing values are labeled <em>State Not Available</em> and never guessed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Independent Dimension Switcher */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setDimension('lead')}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors',
                dimension === 'lead'
                  ? 'bg-[var(--color-brand)] text-white'
                  : 'text-slate-600 hover:bg-slate-50',
              )}
            >
              <MapPin className="w-3.5 h-3.5" />
              Lead State
            </button>
            <button
              type="button"
              onClick={() => setDimension('institution')}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors',
                dimension === 'institution'
                  ? 'bg-[var(--color-brand)] text-white'
                  : 'text-slate-600 hover:bg-slate-50',
              )}
            >
              <Building2 className="w-3.5 h-3.5" />
              Institution State
            </button>
          </div>

          <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={cn('w-3.5 h-3.5', loading && 'animate-spin')} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Honest SEO Manager Notice */}
      {(role === 'seo_manager' || data?.seoDataNote) && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900">
          {data?.seoDataNote ||
            'SEO Manager view shows live SEO-tagged CRM leads only. External Google Analytics / Search Console state traffic metrics are not connected.'}
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-3.5 grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-6 gap-2.5 items-end">
          <FieldLabel>
            <span>Date Period</span>
            <SelectNative value={period} onChange={(e) => setPeriod(e.target.value)} className="h-9 text-xs">
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="custom">Custom Range</option>
            </SelectNative>
          </FieldLabel>

          {period === 'custom' && (
            <>
              <FieldLabel>
                <span>From</span>
                <Input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className="h-9 text-xs" />
              </FieldLabel>
              <FieldLabel>
                <span>To</span>
                <Input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} className="h-9 text-xs" />
              </FieldLabel>
            </>
          )}

          <FieldLabel>
            <span>Lead State</span>
            <SelectNative value={leadStateFilter} onChange={(e) => setLeadStateFilter(e.target.value)} className="h-9 text-xs">
              <option value="">All lead states</option>
              <option value="State Not Available">State Not Available</option>
              {(data?.filterOptions.leadStates || []).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </SelectNative>
          </FieldLabel>

          <FieldLabel>
            <span>Institution State</span>
            <SelectNative value={instStateFilter} onChange={(e) => setInstStateFilter(e.target.value)} className="h-9 text-xs">
              <option value="">All institution states</option>
              <option value="State Not Available">State Not Available</option>
              {(data?.filterOptions.institutionStates || []).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </SelectNative>
          </FieldLabel>

          <FieldLabel>
            <span>City</span>
            <SelectNative value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className="h-9 text-xs">
              <option value="">All cities</option>
              {(data?.filterOptions.cities || []).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </SelectNative>
          </FieldLabel>

          <FieldLabel>
            <span>District</span>
            <SelectNative value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)} className="h-9 text-xs">
              <option value="">All districts</option>
              {(data?.filterOptions.districts || []).map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </SelectNative>
          </FieldLabel>

          <FieldLabel>
            <span>Product</span>
            <SelectNative value={productFilter} onChange={(e) => setProductFilter(e.target.value)} className="h-9 text-xs">
              <option value="">All products</option>
              {(data?.filterOptions.products || []).map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </SelectNative>
          </FieldLabel>

          <FieldLabel>
            <span>Campaign</span>
            <SelectNative value={campaignFilter} onChange={(e) => setCampaignFilter(e.target.value)} className="h-9 text-xs">
              <option value="">All campaigns</option>
              {(data?.filterOptions.campaigns || []).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </SelectNative>
          </FieldLabel>

          <FieldLabel>
            <span>Source</span>
            <SelectNative value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="h-9 text-xs">
              <option value="">All sources</option>
              {(data?.filterOptions.sources || []).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </SelectNative>
          </FieldLabel>

          <FieldLabel>
            <span>Employee</span>
            <SelectNative value={employeeFilter} onChange={(e) => setEmployeeFilter(e.target.value)} className="h-9 text-xs">
              <option value="">All employees</option>
              {(data?.filterOptions.employees || []).map((emp) => (
                <option key={emp} value={emp}>{emp}</option>
              ))}
            </SelectNative>
          </FieldLabel>

          <FieldLabel>
            <span>Status</span>
            <SelectNative value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 text-xs">
              <option value="">All statuses</option>
              {STATUS_NAMES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </SelectNative>
          </FieldLabel>

          <FieldLabel>
            <span>Role</span>
            <SelectNative value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="h-9 text-xs">
              <option value="">All roles</option>
              <option value="executive">Executive</option>
              <option value="marketing_manager">Marketing Manager</option>
              <option value="seo_manager">SEO Manager</option>
            </SelectNative>
          </FieldLabel>

          <div className="flex items-end">
            <Button variant="ghost" size="sm" onClick={resetFilters} className="h-9 w-full text-xs">
              Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div>
      )}

      {/* KPI Strip */}
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2.5">
          {[
            { label: 'Unique Leads', value: data.totals.uniqueLeads, cls: 'text-slate-900' },
            { label: 'States Covered', value: data.totals.statesWithLeads, cls: 'text-blue-700' },
            { label: 'State Not Available', value: data.totals.missingStateLeads, cls: data.totals.missingStateLeads ? 'text-amber-700' : 'text-slate-400' },
            { label: 'Institutions', value: data.totals.institutions, cls: 'text-slate-900' },
            { label: 'Won Leads', value: data.totals.wonLeads, cls: 'text-emerald-700' },
            { label: 'Conversion Rate', value: `${data.totals.conversionRate.toFixed(1)}%`, cls: 'text-emerald-700' },
            { label: 'Pending FU', value: data.totals.followUpsPending, cls: 'text-amber-700' },
            { label: 'Meetings / Visits', value: `${data.totals.meetings} / ${data.totals.visits}`, cls: 'text-slate-900' },
          ].map((item) => (
            <Card key={item.label} className="p-3">
              <div className="text-[10px] font-medium text-slate-500 uppercase tracking-wide">{item.label}</div>
              <div className={cn('font-display text-xl font-bold tabular-nums mt-1', item.cls)}>{item.value}</div>
            </Card>
          ))}
        </div>
      )}

      {/* Map vs Table Panel */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">
              {dimension === 'lead' ? 'Lead State Distribution' : 'Institution State Distribution'}
            </CardTitle>
            <CardDescription className="text-xs">
              {activeSelectedState
                ? `Filtered by ${activeSelectedState}`
                : 'Click a state on the map or switch to Table View for full breakdowns.'}
            </CardDescription>
          </div>
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={cn(
                'px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer',
                viewMode === 'map' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50',
              )}
            >
              <MapIcon className="w-3.5 h-3.5" /> Map
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={cn(
                'px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer',
                viewMode === 'table' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50',
              )}
            >
              <Table2 className="w-3.5 h-3.5" /> Table
            </button>
          </div>
        </CardHeader>
        <CardContent>
          {viewMode === 'map' ? (
            <IndiaStateMap
              states={data?.states || []}
              selectedState={activeSelectedState}
              onSelectState={handleSelectState}
              dimensionLabel={dimension === 'lead' ? 'Lead State' : 'Institution State'}
            />
          ) : (
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-y border-slate-200 bg-slate-50/90 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    <th className="text-left px-3 py-2.5">{dimension === 'lead' ? 'Lead State' : 'Institution State'}</th>
                    <th className="text-right px-2.5 py-2.5">Leads</th>
                    <th className="text-right px-2.5 py-2.5">Inst.</th>
                    <th className="text-right px-2.5 py-2.5">New</th>
                    <th className="text-right px-2.5 py-2.5">Interested</th>
                    <th className="text-right px-2.5 py-2.5">Won</th>
                    <th className="text-right px-2.5 py-2.5">Lost</th>
                    <th className="text-right px-2.5 py-2.5">Conv.</th>
                    <th className="text-right px-2.5 py-2.5">FU Pend/Done</th>
                    <th className="text-right px-3 py-2.5">Mtg / Visit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data?.states || []).length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-8 text-center text-slate-400">No leads recorded for the selected filters.</td>
                    </tr>
                  ) : (
                    (data?.states || []).map((row) => (
                      <tr
                        key={row.state}
                        onClick={() => handleSelectState(activeSelectedState === row.state ? '' : row.state)}
                        className={cn(
                          'hover:bg-slate-50 cursor-pointer tabular-nums',
                          activeSelectedState === row.state && 'bg-blue-50/60',
                        )}
                      >
                        <td className="px-3 py-2.5 font-semibold text-slate-900">
                          {row.state === 'State Not Available' ? (
                            <span className="text-amber-800">{row.state}</span>
                          ) : (
                            row.state
                          )}
                        </td>
                        <td className="px-2.5 py-2.5 text-right font-semibold">{row.leads}</td>
                        <td className="px-2.5 py-2.5 text-right">{row.institutions}</td>
                        <td className="px-2.5 py-2.5 text-right text-blue-700">{row.newCount}</td>
                        <td className="px-2.5 py-2.5 text-right text-teal-700">{row.interested}</td>
                        <td className="px-2.5 py-2.5 text-right font-semibold text-emerald-700">{row.won}</td>
                        <td className="px-2.5 py-2.5 text-right text-red-600">{row.lost}</td>
                        <td className="px-2.5 py-2.5 text-right">{row.conversionRate.toFixed(1)}%</td>
                        <td className="px-2.5 py-2.5 text-right">
                          <span className="text-amber-700">{row.followUpsPending}</span>/{row.followUpsCompleted}
                        </td>
                        <td className="px-3 py-2.5 text-right">{row.meetings} / {row.visits}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cross-state Mismatch Callout */}
      {data && data.sampleCrossStateMismatch.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-1.5 text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Cross-state Leads Detected ({data.sampleCrossStateMismatch.length})
            </CardTitle>
            <CardDescription className="text-xs text-amber-800/80">
              Leads whose recorded Lead State differs from their Institution State. Both values are preserved independently.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {data.sampleCrossStateMismatch.slice(0, 6).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onOpenLead?.(m.id)}
                className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-left text-xs hover:bg-amber-50 cursor-pointer"
              >
                <div className="font-semibold text-slate-900 truncate">
                  {m.name} <span className="font-mono text-[10px] text-slate-400">{m.token}</span>
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  Lead: <strong>{m.leadState}</strong> · Institution: <strong>{m.institutionState}</strong>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Breakdowns & Trend Charts */}
      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm">Lead Volume Trend</CardTitle>
                <CardDescription className="text-xs">Filtered distinct leads over time.</CardDescription>
              </div>
              <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setTrendMode('monthly')}
                  className={cn('px-2 py-0.5 rounded font-semibold cursor-pointer', trendMode === 'monthly' ? 'bg-slate-900 text-white' : 'text-slate-600')}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setTrendMode('daily')}
                  className={cn('px-2 py-0.5 rounded font-semibold cursor-pointer', trendMode === 'daily' ? 'bg-slate-900 text-white' : 'text-slate-600')}
                >
                  Daily
                </button>
              </div>
            </CardHeader>
            <CardContent className="h-[230px]">
              {(trendMode === 'monthly' ? data.trends.monthly : data.trends.daily).length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">No trend data available</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={
                      trendMode === 'monthly'
                        ? data.trends.monthly.map((m) => ({ label: m.month, count: m.count }))
                        : data.trends.daily.map((d) => ({ label: d.date, count: d.count }))
                    }
                    margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#475569' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Line type="monotone" dataKey="count" name="Leads" stroke="#1240e0" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Product &amp; Campaign Breakdown</CardTitle>
              <CardDescription className="text-xs">Top products within current state selection.</CardDescription>
            </CardHeader>
            <CardContent className="h-[230px]">
              {data.distributions.products.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">No product data</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.distributions.products.slice(0, 7)} layout="vertical" margin={{ top: 4, right: 12, left: 8, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 10, fill: '#475569' }} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar dataKey="count" name="Leads" fill="#0d9488" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: 'By Campaign', rows: data.distributions.campaigns },
            { title: 'By Status', rows: data.distributions.statuses },
            { title: 'By Employee', rows: data.distributions.employees },
          ].map((box) => (
            <Card key={box.title}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">{box.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5 text-xs">
                {box.rows.length === 0 ? (
                  <p className="py-4 text-center text-slate-400">No records</p>
                ) : (
                  box.rows.slice(0, 8).map((r) => (
                    <div key={r.name} className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 last:border-0">
                      <span className="text-slate-700 truncate">{r.name}</span>
                      <span className="font-semibold text-slate-900 tabular-nums shrink-0">{r.count}</span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
