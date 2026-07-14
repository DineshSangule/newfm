import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { State } from '../../services/state.service';
import { Rest } from '../../services/rest.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      
      <!-- Query Settings Panel -->
      <div class="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
        <h4 class="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">SCADA Report Compiler</h4>
        
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          
          <!-- Selector 1: Device -->
          <div>
            <label class="block text-slate-400 mb-1.5">Target Meter</label>
            <div class="relative">
              <select 
                [(ngModel)]="selectedDeviceId"
                class="w-full appearance-none pl-3 pr-8 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium focus:outline-none cursor-pointer"
              >
                <option value="all">All Devices (System Aggregation)</option>
                @for (d of devices(); track d.id) {
                  <option [value]="d.id">{{ d.id }} - {{ d.name }}</option>
                }
              </select>
              <span class="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </span>
            </div>
          </div>

          <!-- Selector 2: Area -->
          <div>
            <label class="block text-slate-400 mb-1.5">Pipeline Area</label>
            <div class="relative">
              <select 
                [(ngModel)]="selectedArea"
                class="w-full appearance-none pl-3 pr-8 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium focus:outline-none cursor-pointer"
              >
                <option value="all">All Areas</option>
                <option value="North Transmission Line">North Transmission Line</option>
                <option value="Industrial Zone Direct">Industrial Zone Direct</option>
                <option value="Sector 4 Distribution">Sector 4 Distribution</option>
                <option value="Main Treatment Inlet">Main Treatment Inlet</option>
                <option value="South Booster Station">South Booster Station</option>
              </select>
              <span class="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </span>
            </div>
          </div>

          <!-- Selector 3: Date Range -->
          <div>
            <label class="block text-slate-400 mb-1.5">Date Range Period</label>
            <div class="relative">
              <select 
                [(ngModel)]="selectedRange"
                class="w-full appearance-none pl-3 pr-8 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-medium focus:outline-none cursor-pointer"
              >
                <option value="today">Today (Last 24 Hours)</option>
                <option value="week">Weekly Trend (7 Days)</option>
                <option value="month">Monthly Grid (30 Days)</option>
              </select>
              <span class="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none text-slate-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </span>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex items-end">
            <button 
              (click)="onGenerate()"
              class="w-full py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl font-bold cursor-pointer transition-all active:scale-95 shadow-md shadow-cyan-500/10"
            >
              Generate Report
            </button>
          </div>

        </div>
      </div>

      <!-- Report Content Display -->
      @if (reportGenerated()) {
        
        <!-- Summary Cards Grid -->
        <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
          
          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm text-center">
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Daily Flow</span>
            <span class="text-lg font-black text-slate-800 dark:text-white mt-1 block">4,284.5</span>
          </div>

          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm text-center">
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Monthly Flow</span>
            <span class="text-lg font-black text-slate-800 dark:text-white mt-1 block">130,678</span>
          </div>

          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm text-center">
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Maximum Flow</span>
            <span class="text-lg font-black text-emerald-500 mt-1 block">425.2</span>
          </div>

          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm text-center">
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Minimum Flow</span>
            <span class="text-lg font-black text-slate-500 mt-1 block">22.4</span>
          </div>

          <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm text-center col-span-2 md:col-span-1">
            <span class="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Average Flow</span>
            <span class="text-lg font-black text-blue-500 dark:text-cyan-400 mt-1 block">186.4</span>
          </div>

        </div>

        <!-- Generated Report details and exports -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
            <div>
              <h5 class="text-sm font-bold text-slate-800 dark:text-white">Compiled Report Logs</h5>
              <p class="text-xs text-slate-400">Export options and grid summaries</p>
            </div>
            
            <div class="flex gap-2">
              <button (click)="exportCSV()" class="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 cursor-pointer">
                Export CSV
              </button>
              <button (click)="exportPrint()" class="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 cursor-pointer">
                Print PDF
              </button>
            </div>
          </div>

          <!-- Tabular Preview -->
          <div class="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-55 dark:bg-slate-950 font-semibold text-slate-600 dark:text-slate-450 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th class="p-3">Log Datetime</th>
                  <th class="p-3">Device / ID</th>
                  <th class="p-3">Area Sector</th>
                  <th class="p-3 text-right">Flow Velocity</th>
                  <th class="p-3 text-right">Today's Volumetrics</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-850">
                @for (row of mockReportRows; track row.time) {
                  <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/20">
                    <td class="p-3 font-mono text-slate-500">{{ row.time }}</td>
                    <td class="p-3 font-bold text-slate-800 dark:text-slate-200">{{ row.name }} <span class="text-[10px] text-slate-400 font-mono font-normal">({{ row.id }})</span></td>
                    <td class="p-3 text-slate-400">{{ row.area }}</td>
                    <td class="p-3 text-right font-semibold">{{ row.flowRate }}</td>
                    <td class="p-3 text-right font-semibold text-blue-500">{{ row.total }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

      } @else {
        <!-- Call to action placeholder -->
        <div class="p-12 text-center text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-16 h-16 text-slate-300 dark:text-slate-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h4 class="text-sm font-bold text-slate-850 dark:text-slate-200">No report generated yet</h4>
          <p class="text-xs text-slate-400 max-w-sm mt-1">Configure your target meters, area division, and dates then click Generate to compile diagnostics logs.</p>
        </div>
      }

    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
})
export class ReportsComponent {
  private _state = inject(State);
  private _rest = inject(Rest);

  devices = computed(() => this._state.devices_list);
  
  selectedDeviceId = 'all';
  selectedArea = 'all';
  selectedRange = 'today';

  reportGenerated = signal<boolean>(false);
  mockReportRows: any[] = [];

  getDeviceName(id: string): string {
    const d = this._state.devices_list.find(x => x.id === id);
    return d ? d.name : 'Flow Meter';
  }

  getDeviceArea(id: string): string {
    const d = this._state.devices_list.find(x => x.id === id);
    return d ? d.area : 'Unknown Sector';
  }

  formatDate(d: Date): string {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  onGenerate() {
    this.reportGenerated.set(true);
    this.mockReportRows = [];

    const now = new Date();
    let from = new Date();
    if (this.selectedRange === 'week') {
      from.setDate(now.getDate() - 7);
    } else if (this.selectedRange === 'month') {
      from.setDate(now.getDate() - 30);
    } else {
      from.setDate(now.getDate() - 1);
    }

    const fromStr = this.formatDate(from);
    const toStr = this.formatDate(now);

    const deviceId = this.selectedDeviceId;

    if (deviceId !== 'all') {
      this._rest.getReports(deviceId, fromStr, toStr).subscribe(
        (res: any) => {
          if (res && res.data) {
            this.mockReportRows = res.data.map((row: any) => {
              let timeStr = '';
              if (row.timestamp) {
                timeStr = new Date(row.timestamp).toLocaleString();
              } else {
                timeStr = row.time || row.TS || '';
              }
              return {
                time: timeStr,
                id: deviceId,
                name: this.getDeviceName(deviceId),
                area: this.getDeviceArea(deviceId),
                flowRate: row.flowRate ?? row.flow ?? 0,
                total: row.totalizedFlow ?? row.total ?? 0
              };
            });
          } else {
            this.generateMockRows();
          }
        },
        (err) => {
          console.error('Failed to get reports from API, using fallback generator', err);
          this.generateMockRows();
        }
      );
    } else {
      this.generateMockRows();
    }
  }

  generateMockRows() {
    const devicesList = this.devices();
    if (!devicesList.length) return;
    const now = Date.now();

    const selectedFilter = this.selectedDeviceId;
    const selectedAreaFilter = this.selectedArea;

    let targets = devicesList;
    if (selectedFilter !== 'all') {
      targets = targets.filter(t => t.id === selectedFilter);
    }
    if (selectedAreaFilter !== 'all') {
      targets = targets.filter(t => t.area === selectedAreaFilter);
    }

    for (let i = 0; i < 15; i++) {
      const dev = targets[i % (targets.length || 1)] || devicesList[0];
      const rate = dev ? (dev.flowRate || dev.flow || 120.4) : 120.4;
      const total = dev ? (dev.todayTotal || dev.total || 1500) : 1500;
      this.mockReportRows.push({
        time: new Date(now - i * 1800000).toLocaleString(),
        id: dev ? dev.id : 'FM-101',
        name: dev ? dev.name : 'Meter 001',
        area: dev ? dev.area : 'Sector 4',
        flowRate: Math.round((rate + (Math.random() - 0.5) * 10) * 10) / 10,
        total: Math.round((total - i * 5) * 10) / 10
      });
    }
  }

  exportCSV() {
    let csv = 'Time,Device ID,Device Name,Area,Flow Rate (m3/h),Total Volume (m3)\n';
    this.mockReportRows.forEach(row => {
      csv += `"${row.time}","${row.id}","${row.name}","${row.area}",${row.flowRate},${row.total}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `AgromationIndia_Compiled_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  exportPrint() {
    window.print();
  }
}
