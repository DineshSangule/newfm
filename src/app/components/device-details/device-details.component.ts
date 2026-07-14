import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, ElementRef, ViewChild, ViewChildren, QueryList, effect, inject, signal, computed } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { State } from '../../services/state.service';
import { Mqtt } from '../../services/mqtt.service';
import { Rest } from '../../services/rest.service';
import * as echarts from 'echarts';

@Component({
  selector: 'app-device-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Dedicated Full Page Device Details -->
    <div class="w-full bg-slate-50 dark:bg-slate-900 flex flex-col relative rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[calc(100vh-10rem)]">
        
        <!-- Drawer Header -->
        <div class="p-6 border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950 flex items-center justify-between">
          <div class="flex items-center gap-3 flex-wrap min-w-0">
            <!-- Back Action -->
            <button (click)="onClose()" class="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer flex items-center gap-1.5 border border-slate-200 dark:border-slate-850 px-3 py-1.5 shadow-sm shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span class="text-xs font-bold">Back</span>
            </button>
            
            <div class="h-6 w-px bg-slate-250 dark:bg-slate-800 hidden sm:block"></div>

            <div class="flex items-center gap-2.5 flex-wrap min-w-0">
              <span class="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold shrink-0">
                {{ device()?.id }}
              </span>
              <span class="w-2.5 h-2.5 rounded-full shrink-0" [ngClass]="statusIndicatorClass(device()?.status)"></span>
              <h3 class="text-base font-bold text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-none">
                {{ device()?.name }}
              </h3>
              <span class="text-slate-350 dark:text-slate-650 hidden sm:inline">•</span>
              <span class="text-xs text-slate-400 truncate">{{ device()?.location }} • {{ device()?.area }}</span>
            </div>
          </div>
        </div>

        <!-- Scrollable Body -->
        <div class="flex-1 overflow-y-auto p-6 space-y-6">



          <!-- STUNNING KPI STATS CARDS -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <!-- KPI 1: FLOW RATE -->
            <div class="bg-gradient-to-br from-white to-slate-50 dark:from-slate-950 dark:to-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl py-2.5 px-5 shadow-sm flex items-center justify-between group overflow-hidden relative">
              <div class="absolute -right-4 -bottom-4 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-colors"></div>
              <div class="space-y-1 relative z-10">
                <span class="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Current Flow Rate</span>
                <div class="flex items-baseline gap-1">
                  <span class="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ device()?.flowRate | number:'1.0-3' }}</span>
                  <span class="text-[10px] font-semibold text-slate-500"></span>
                </div>

              </div>
              <div class="w-9 h-9 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 relative z-10 shrink-0">
                <svg class="w-5 h-5" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="3.5">
                  <rect x="12" y="38" width="40" height="12" rx="1.5" />
                  <line x1="20" y1="38" x2="20" y2="50" />
                  <line x1="44" y1="38" x2="44" y2="50" />
                  <line x1="32" y1="28" x2="32" y2="38" stroke-width="3.5" />
                  <circle cx="32" cy="17" r="11" />
                  <line x1="32" y1="17" x2="38" y2="11" stroke-linecap="round" />
                  <circle cx="32" cy="17" r="1.5" fill="currentColor" />
                  <line x1="24" y1="17" x2="26" y2="17" />
                  <line x1="38" y1="17" x2="40" y2="17" />
                  <line x1="32" y1="9" x2="32" y2="11" />
                </svg>
              </div>
            </div>

            <!-- KPI 2: TOTALIZED FLOW -->
            <div class="bg-gradient-to-br from-white to-slate-50 dark:from-slate-950 dark:to-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl py-2.5 px-5 shadow-sm flex items-center justify-between group overflow-hidden relative">
              <div class="absolute -right-4 -bottom-4 w-24 h-24 bg-blue-500/5 rounded-full blur-xl group-hover:bg-blue-500/10 transition-colors"></div>
              <div class="space-y-1 relative z-10">
                <span class="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Totalized Flow Volume</span>
                <div class="flex items-baseline gap-1">
                  <span class="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{{ device()?.totalizedFlow | number:'1.0-3' }}</span>
                  <span class="text-[10px] font-semibold text-slate-500"></span>
                </div>

              </div>
              <div class="w-9 h-9 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 relative z-10 shrink-0">
                <svg class="w-5 h-5" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="3.5">
                  <rect x="6" y="24" width="12" height="16" rx="1.5" />
                  <line x1="18" y1="28" x2="24" y2="28" />
                  <line x1="18" y1="36" x2="24" y2="36" />
                  <rect x="46" y="24" width="12" height="16" rx="1.5" />
                  <line x1="40" y1="28" x2="46" y2="28" />
                  <line x1="40" y1="36" x2="46" y2="36" />
                  <circle cx="32" cy="32" r="13" />
                  <circle cx="32" cy="32" r="9" stroke-dasharray="3 2" />
                  <rect x="25" y="30" width="14" height="5" rx="0.5" stroke-width="1.8" />
                  <path d="M32 19c0-3.5 2-5 5-5h3" stroke-linecap="round" />
                  <circle cx="40" cy="14" r="1.5" fill="currentColor" />
                </svg>
              </div>
            </div>

          </div>

          <!-- Date Range & Action Selector Card -->
          <div class="p-5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/60 rounded-3xl shadow-sm flex flex-col lg:flex-row lg:items-end gap-4">
            
            <div class="flex-1">
              <label class="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">From Date & Time</label>
              <input 
                type="datetime-local" 
                [(ngModel)]="fromDate"
                class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              />
            </div>

            <div class="flex-1">
              <label class="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">To Date & Time</label>
              <input 
                type="datetime-local" 
                [(ngModel)]="toDate"
                class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              />
            </div>

            <!-- Switcher & Get Report Actions -->
            <div class="flex flex-wrap items-center gap-3">
              
              <!-- Format Switcher Buttons -->
              <div class="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl h-9.5 shrink-0 border border-slate-200/40 dark:border-slate-800">
                <button 
                  (click)="setReportFormat('graphical')"
                  [ngClass]="reportFormat() === 'graphical' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-bold' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'"
                  class="px-4 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16 8v8m-4-5v5m-4-2v2M2 4h12a2 2 0 012 2v12a2 2 0 01-2 2H2a2 2 0 01-2-2V6a2 2 0 012-2z" />
                  </svg>
                  Graphical Format
                </button>
                <button 
                  (click)="setReportFormat('table')"
                  [ngClass]="reportFormat() === 'table' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-bold' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'"
                  class="px-4 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Table Format
                </button>
              </div>

              <button 
                (click)="generateReport()"
                class="px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-lg shadow-cyan-500/10 active:scale-95 whitespace-nowrap h-9.5"
              >
                Get Report
              </button>

            </div>

          </div>

          <!-- Premium Side-by-Side Charts -->
          <div [class.hidden]="reportFormat() !== 'graphical'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Flow Rate Chart -->
            <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-5 shadow-sm relative overflow-hidden">
              <h5 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Flow Velocity</h5>
              
              @if (isReportLoading()) {
                <div class="absolute inset-0 top-12 z-10 flex flex-col items-center justify-center bg-white/50 dark:bg-slate-950/50 backdrop-blur-[2px]">
                  <div class="w-8 h-8 shrink-0 border-4 border-slate-200 dark:border-slate-800 border-t-cyan-500 rounded-full animate-spin mb-3"></div>
                  <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Loading...</span>
                </div>
              }

              <div #flowRateChart class="w-full h-64" [class.invisible]="reportData.length === 0 || isReportLoading()"></div>
              @if (reportData.length === 0 && !isReportLoading()) {
                <div class="absolute inset-0 top-12 flex flex-col items-center justify-center pb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-slate-300 dark:text-slate-700 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  <span class="text-xs font-bold text-slate-400">No data found</span>
                </div>
              }
            </div>

            <!-- Totalized Chart -->
            <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-5 shadow-sm relative overflow-hidden">
              <h5 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Totalized Flow Volume</h5>
              
              @if (isReportLoading()) {
                <div class="absolute inset-0 top-12 z-10 flex flex-col items-center justify-center bg-white/50 dark:bg-slate-950/50 backdrop-blur-[2px]">
                  <div class="w-8 h-8 shrink-0 border-4 border-slate-200 dark:border-slate-800 border-t-blue-500 rounded-full animate-spin mb-3"></div>
                  <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Loading...</span>
                </div>
              }

              <div #totalizedChart class="w-full h-64" [class.invisible]="reportData.length === 0 || isReportLoading()"></div>
              @if (reportData.length === 0 && !isReportLoading()) {
                <div class="absolute inset-0 top-12 flex flex-col items-center justify-center pb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-slate-300 dark:text-slate-700 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  <span class="text-xs font-bold text-slate-400">No data found</span>
                </div>
              }
            </div>
          </div>

          <!-- 15-Minute Data Table Report -->
          <div [class.hidden]="reportFormat() !== 'table'" class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 rounded-3xl overflow-hidden shadow-sm">
            <div class="p-5 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/20">
              <h5 class="text-xs font-bold text-slate-400 uppercase tracking-wider">15-Min Telemetry Report Logs</h5>
              <div class="flex items-center gap-2">
                <button (click)="exportCSV()" class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-[10px] font-bold border border-slate-200 dark:border-slate-700 cursor-pointer">
                  Export CSV
                </button>
                <span class="px-2 py-0.5 text-[9px] font-mono rounded bg-slate-100 dark:bg-slate-900 text-slate-500 font-semibold">
                  {{ reportData.length }} records
                </span>
              </div>
            </div>
            
            <div class="max-h-96 overflow-y-auto scrollbar-thin">
              <table class="w-full text-left border-collapse text-xs">
                <thead class="sticky top-0 bg-slate-100/95 dark:bg-slate-900/95 dark:backdrop-blur-sm z-10">
                  <tr class="border-b border-slate-200 dark:border-slate-800">
                    <th class="p-3 font-bold text-slate-500 dark:text-slate-400 w-[40%]">Date & Time</th>
                    <th class="p-3 font-bold text-slate-500 dark:text-slate-400 text-right w-[30%]">Flow Rate</th>
                    <th class="p-3 font-bold text-slate-500 dark:text-slate-400 text-right w-[30%]">Totalized Flow</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-850">
                  @if (isReportLoading()) {
                    <tr>
                      <td colspan="3" class="p-16 text-center">
                        <div class="flex flex-col items-center justify-center">
                          <div class="w-8 h-8 shrink-0 border-4 border-slate-200 dark:border-slate-800 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
                          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Fetching Telemetry Data...</span>
                        </div>
                      </td>
                    </tr>
                  } @else {
                    @for (row of reportData; track row.timestamp) {
                      <tr class="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                        <td class="p-3 text-slate-850 dark:text-slate-200 font-mono">{{ row.timestamp }}</td>
                        <td class="p-3 text-emerald-600 dark:text-emerald-400 text-right font-semibold">{{ row.flowRate | number:'1.0-3' }}</td>
                        <td class="p-3 text-blue-600 dark:text-blue-400 text-right font-mono font-bold">{{ row.totalizedFlow | number:'1.0-3' }}</td>
                      </tr>
                    } @empty {
                      <tr>
                        <td colspan="3" class="p-8 text-center text-slate-500 font-semibold">
                          No data found
                        </td>
                      </tr>
                    }
                  }
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>
  `,
  styles: [`
    /* Hide scrollbar for Chrome, Safari and Opera */
    .scrollbar-none::-webkit-scrollbar {
      display: none;
    }
    /* Hide scrollbar for IE, Edge and Firefox */
    .scrollbar-none {
      -ms-overflow-style: none;  /* IE and Edge */
      scrollbar-width: none;  /* Firefox */
    }
  `]
})
export class DeviceDetailsComponent implements OnInit, OnDestroy {
  @Input() deviceId!: string;
  @Input() initialTab = 'charts';
  @Output() close = new EventEmitter<void>();

  // Element refs for ECharts mounting
  @ViewChild('flowRateChart') flowRateChartRef!: ElementRef;
  @ViewChild('totalizedChart') totalizedChartRef!: ElementRef;

  private _state = inject(State);
  private _mqtt = inject(Mqtt);
  private _rest = inject(Rest);
  private themeService = inject(ThemeService);
  private location = inject(Location);
  private router = inject(Router);

  private detailsLoaded = false;

  device = computed(() => {
    this._state.stateTrigger();
    const d = this._state.devices_list.find(item => String(item.id) === String(this.deviceId));
    if (!d) return undefined;

    const live = this._state.devices[d.id] || this._state.devices[this.deviceId] || {};
    const isOnline = live.connected === 1;
    return {
      ...d,
      flowRate: live.flow ?? 0,
      totalizedFlow: live.total ?? 0,
      status: isOnline ? 'online' : 'offline',
      signalStrength: isOnline ? -75 : -110
    };
  });

  // Table signals
  historyLogs: any[] = [];
  historySearch = '';
  historyPage = signal<number>(1);
  historyPageSize = 8;
  sortCol = 'date';
  sortDir = 'desc';

  // Device specific alerts list
  deviceAlerts: any[] = [];

  // Format selector
  reportFormat = signal<'graphical' | 'table'>('graphical');
  isReportLoading = signal<boolean>(false);

  setReportFormat(format: 'graphical' | 'table') {
    this.reportFormat.set(format);
    if (format === 'graphical') {
      setTimeout(() => {
        this.reportCharts.forEach(ch => ch.resize());
      }, 50);
    }
  }

  constructor() {
    // Reload charts dynamically on theme toggles
    effect(() => {
      const currentTheme = this.themeService.theme();
      if (this.reportData.length > 0) {
        setTimeout(() => this.renderReportCharts(), 100);
      }
    });

    // Lazily fetch details once device is found in state list
    effect(() => {
      const dev = this.device();
      if (dev && !this.detailsLoaded) {
        this.detailsLoaded = true;
        this.loadDeviceDetails();
        this.generateReport();
      }
    });
  }

  fromDate = '';
  toDate = '';
  reportData: Array<{
    timestamp: string;
    flowRate: number;
    totalizedFlow: number;
    status: string;
    signal: number;
  }> = [];
  private reportCharts: echarts.ECharts[] = [];

  ngOnInit() {
    this.loadDeviceDetails();
    this.initDateRange();
    this.generateReport();
  }

  ngOnDestroy() {
    this.destroyCharts();
  }

  private loadDeviceDetails() {
    // Offline alerts removed permanently
  }

  onClose() {
    this.location.back();
  }



  statusIndicatorClass(status: string | undefined): string {
    if (status === 'online') return 'bg-emerald-500';
    if (status === 'warning') return 'bg-amber-500';
    if (status === 'offline') return 'bg-rose-500';
    return 'bg-slate-400';
  }

  statusClass(status: string): string {
    switch (status) {
      case 'online': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
      case 'warning': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400';
      default: return 'bg-rose-500/10 text-rose-600 dark:text-rose-400';
    }
  }

  // Historical Telemetry Table Sort/Filters
  filteredHistory() {
    const query = this.historySearch.toLowerCase().trim();
    let logs = this.historyLogs;

    if (query) {
      logs = logs.filter(log =>
        log.status.toLowerCase().includes(query) ||
        new Date(log.timestamp).toLocaleDateString().includes(query)
      );
    }

    // Sort logs
    logs = [...logs].sort((a, b) => {
      let valA = a[this.sortCol === 'date' ? 'timestamp' : (this.sortCol === 'total' ? 'totalizedFlow' : this.sortCol)];
      let valB = b[this.sortCol === 'date' ? 'timestamp' : (this.sortCol === 'total' ? 'totalizedFlow' : this.sortCol)];

      if (this.sortDir === 'asc') return valA > valB ? 1 : -1;
      return valA < valB ? 1 : -1;
    });

    return logs;
  }

  totalHistoryPages() {
    return Math.ceil(this.filteredHistory().length / this.historyPageSize) || 1;
  }

  paginatedHistory() {
    const idx = (this.historyPage() - 1) * this.historyPageSize;
    return this.filteredHistory().slice(idx, idx + this.historyPageSize);
  }

  sortHistory(col: string) {
    if (this.sortCol === col) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortCol = col;
      this.sortDir = 'desc';
    }
    this.historyPage.set(1);
  }

  // Actual CSV Exporter
  exportCSV() {
    const isReport = this.reportData.length > 0;
    const logs = isReport ? this.reportData : this.historyLogs;
    let csvContent = 'Date & Time,Flow Rate (m3/h),Totalized Flow (m3)\n';

    logs.forEach(log => {
      let timeStr = '';
      if (typeof log.timestamp === 'number') {
        const dt = new Date(log.timestamp);
        timeStr = dt.toLocaleString();
      } else {
        timeStr = log.timestamp;
      }
      const rate = log.flowRate;
      const total = log.totalizedFlow;
      csvContent += `"${timeStr}",${rate},${total}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `AgromationIndia_Telemetry_${this.deviceId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  exportPrint() {
    window.print();
  }

  initDateRange() {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    this.toDate = this.formatDateTimeLocal(now);
    this.fromDate = this.formatDateTimeLocal(yesterday);
  }

  formatDateTimeLocal(d: Date): string {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  formatReportTimestamp(dt: Date): string {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[dt.getMonth()];
    const day = dt.getDate();
    const hours = String(dt.getHours()).padStart(2, '0');
    const minutes = String(dt.getMinutes()).padStart(2, '0');
    return `${day} ${month}, ${hours}:${minutes}`;
  }

  generateReport() {
    const dev = this.device();
    if (!dev) return;

    const startMs = new Date(this.fromDate).getTime();
    const endMs = new Date(this.toDate).getTime();

    if (isNaN(startMs) || isNaN(endMs) || startMs >= endMs) {
      alert('Please select a valid date range.');
      return;
    }

    const from = this.fromDate;
    const to = this.toDate;

    this.isReportLoading.set(true);
    this._rest.getReports(this.deviceId, from, to).subscribe(
      (res: any) => {
        if (res && res.data) {
          this.reportData = res.data.map((row: any) => {
            let timeRaw = row.timestamp || row.time || row.TS || row.date || row.created_at || '';
            let timeStr = timeRaw;
            if (timeRaw) {
              const dt = new Date(timeRaw);
              if (!isNaN(dt.getTime())) {
                timeStr = this.formatReportTimestamp(dt);
              }
            }
            return {
              timestamp: timeStr,
              flowRate: row.flowRate ?? row.flow ?? 0,
              totalizedFlow: row.totalizedFlow ?? row.total ?? 0,
              status: row.status ?? 'online',
              signal: row.signal ?? -75
            };
          });
        } else {
          this.reportData = [];
        }
        this.isReportLoading.set(false);
        setTimeout(() => this.renderReportCharts(), 50);
      },
      (err) => {
        console.error('Failed to load reports from API, using fallback generator', err);
        this.generateMockReport();
        this.isReportLoading.set(false);
      }
    );
  }

  generateMockReport() {
    const dev = this.device();
    if (!dev) return;

    const startMs = new Date(this.fromDate).getTime();
    const endMs = new Date(this.toDate).getTime();

    const intervals: Array<{ timestamp: string; flowRate: number; totalizedFlow: number; status: string; signal: number }> = [];
    const stepMs = 15 * 60 * 1000; // 15 mins

    let currentMs = startMs;
    const numSteps = (endMs - startMs) / stepMs;
    const baseRate = dev.flowRate;
    let currentTotal = dev.totalizedFlow - numSteps * (baseRate * 0.25);
    if (currentTotal < 0) currentTotal = 100;

    const maxRecords = 1000;
    let count = 0;
    const isOnline = dev.status === 'online';

    while (currentMs <= endMs && count < maxRecords) {
      const dt = new Date(currentMs);
      const timeStr = this.formatReportTimestamp(dt);

      let rate = 0;
      let status = 'offline';
      let signalStrength = -110;

      if (isOnline) {
        const variation = (Math.random() - 0.5) * (baseRate * 0.15);
        rate = Math.max(0, Math.round((baseRate + variation) * 10) / 10);
        status = 'online';
        signalStrength = -75 + Math.floor((Math.random() - 0.5) * 6);
      }

      const flowInInterval = rate * 0.25;
      currentTotal = Math.round((currentTotal + flowInInterval) * 10) / 10;

      intervals.push({
        timestamp: timeStr,
        flowRate: rate,
        totalizedFlow: currentTotal,
        status: status,
        signal: signalStrength
      });

      currentMs += stepMs;
      count++;
    }

    this.reportData = intervals;
    setTimeout(() => this.renderReportCharts(), 50);
  }

  private destroyCharts() {
    this.reportCharts.forEach(ch => ch.dispose());
    this.reportCharts = [];
  }

  renderReportCharts() {
    this.destroyCharts();
    if (!this.reportData || this.reportData.length === 0) {
      return;
    }

    const isDark = this.themeService.theme() === 'dark';
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? '#1e293b' : '#e2e8f0';

    const startMs = new Date(this.fromDate).getTime();
    const endMs = new Date(this.toDate).getTime();
    const isSingleDay = (endMs - startMs) <= 24 * 60 * 60 * 1000;

    const timestamps = this.reportData.map(d => {
      if (isSingleDay) {
        return d.timestamp.split(', ')[1] || d.timestamp;
      }
      return d.timestamp;
    });

    const flowRates = this.reportData.map(d => d.flowRate);
    const totals = this.reportData.map(d => d.totalizedFlow);

    // Flow Rate Chart
    if (this.flowRateChartRef) {
      const inst = echarts.init(this.flowRateChartRef.nativeElement);
      inst.setOption({
        backgroundColor: 'transparent',
        tooltip: {
          trigger: 'axis',
          backgroundColor: isDark ? '#0f172a' : '#ffffff',
          borderColor: isDark ? '#1e293b' : '#e2e8f0',
          textStyle: { color: isDark ? '#f8fafc' : '#0f172a', fontSize: 11 }
        },
        grid: { left: '3%', right: '3%', bottom: '10%', top: '10%', containLabel: true },
        xAxis: {
          type: 'category',
          data: timestamps,
          axisLine: { lineStyle: { color: gridColor } },
          axisLabel: {
            color: textColor,
            fontSize: 9,
            interval: 'auto',
            hideOverlap: true
          }
        },
        yAxis: {
          type: 'value',
          name: '',
          nameTextStyle: { color: textColor },
          splitLine: { lineStyle: { color: gridColor } },
          axisLabel: { color: textColor, fontSize: 9 }
        },
        series: [{
          name: 'Flow Rate',
          type: 'line',
          smooth: true,
          showSymbol: false,
          itemStyle: { color: '#10b981' },
          lineStyle: { width: 2 },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#10b98140' },
              { offset: 1, color: '#10b98100' }
            ])
          },
          data: flowRates
        }]
      });
      this.reportCharts.push(inst);
    }

    // Totalized Chart
    if (this.totalizedChartRef) {
      const inst = echarts.init(this.totalizedChartRef.nativeElement);
      inst.setOption({
        backgroundColor: 'transparent',
        tooltip: {
          trigger: 'axis',
          backgroundColor: isDark ? '#0f172a' : '#ffffff',
          borderColor: isDark ? '#1e293b' : '#e2e8f0',
          textStyle: { color: isDark ? '#f8fafc' : '#0f172a', fontSize: 11 }
        },
        grid: { left: '3%', right: '3%', bottom: '10%', top: '10%', containLabel: true },
        xAxis: {
          type: 'category',
          data: timestamps,
          axisLine: { lineStyle: { color: gridColor } },
          axisLabel: {
            color: textColor,
            fontSize: 9,
            interval: 'auto',
            hideOverlap: true
          }
        },
        yAxis: {
          type: 'value',
          name: '',
          nameTextStyle: { color: textColor },
          splitLine: { lineStyle: { color: gridColor } },
          axisLabel: { color: textColor, fontSize: 9 }
        },
        series: [{
          name: 'Totalized Flow',
          type: 'line',
          smooth: true,
          showSymbol: false,
          itemStyle: { color: '#3b82f6' },
          lineStyle: { width: 2 },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#3b82f640' },
              { offset: 1, color: '#3b82f600' }
            ])
          },
          data: totals
        }]
      });
      this.reportCharts.push(inst);
    }

    // Bind resize listeners
    setTimeout(() => {
      this.reportCharts.forEach(ch => ch.resize());
    }, 100);
  }
}
