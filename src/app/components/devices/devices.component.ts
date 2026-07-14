import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { State } from '../../services/state.service';
import { Mqtt } from '../../services/mqtt.service';

@Component({
  selector: 'app-devices',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      
      <!-- Filter Bar -->
      <div class="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        <!-- Search bar -->
        <div class="relative flex-1 max-w-md">
          <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input 
            type="text" 
            placeholder="Search by ID, name or area..." 
            [ngModel]="searchQuery()"
            (ngModelChange)="searchQuery.set($event)"
            class="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
          />
        </div>

        <!-- Filters Group -->
        <div class="flex items-center gap-3">
          


          <!-- Status Segmented Pills -->
          <div class="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800 h-9 shrink-0 shadow-sm">
            <button 
              (click)="selectedStatus.set('all')"
              [ngClass]="selectedStatus() === 'all' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-bold' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'"
              class="px-3.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
            >
              All
            </button>
            <button 
              (click)="selectedStatus.set('online')"
              [ngClass]="selectedStatus() === 'online' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-bold' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'"
              class="px-3.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Online
            </button>
            <button 
              (click)="selectedStatus.set('offline')"
              [ngClass]="selectedStatus() === 'offline' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-bold' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'"
              class="px-3.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
              Offline
            </button>
          </div>

        </div>

      </div>

      <!-- Devices Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        @for (device of paginatedDevices(); track device.id) {
          
          <!-- DEVICE CARD -->
          <div 
            (click)="openDetails(device.id)"
            class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col group relative overflow-hidden cursor-pointer"
          >
            
            <!-- Top Section -->
            <div class="flex items-start justify-between relative z-10">
              <div class="min-w-0">
                <h4 class="text-sm font-bold text-slate-900 dark:text-white truncate">{{ device.name }}</h4>
                <p class="text-[10px] text-slate-400 truncate mt-0.5">{{ device.location }}</p>
                <p class="text-[9px] font-medium text-slate-500 truncate">{{ device.area }}</p>
              </div>

              <!-- Status Badge -->
              <span class="px-2 py-0.5 text-[9px] font-bold rounded-full uppercase tracking-wider shrink-0" [ngClass]="statusBadgeClasses(device.status)">
                {{ device.status }}
              </span>
            </div>

            <!-- Middle Section: Gauges or Offline Text -->
            @if (device.cardState === 'online') {
              <div class="grid grid-cols-2 gap-2 my-6 relative z-10 justify-items-center w-full">
                
                <!-- Gauge 1: Today's Total Water (m³) -->
                <div class="flex flex-col items-center text-center w-full">
                  <div class="relative w-full aspect-square max-w-32 flex items-center justify-center mx-auto">
                    <!-- Circular Gauge Progress SVG -->
                    <svg class="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 112 112">
                      <circle cx="56" cy="56" r="46" stroke="currentColor" class="text-blue-500 dark:text-blue-400" stroke-width="4.5" fill="transparent" />
                    </svg>
                    
                    <!-- Inside Text & Icon -->
                    <div class="flex flex-col items-center justify-center px-1 w-full text-center select-none">
                      <!-- Detailed Water Meter Icon -->
                      <svg class="w-7 h-7 text-blue-500 dark:text-blue-400 mb-1 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="3.2">
                        <!-- Left pipe connection and flange -->
                        <rect x="6" y="24" width="12" height="16" rx="1.5" />
                        <line x1="18" y1="28" x2="24" y2="28" />
                        <line x1="18" y1="36" x2="24" y2="36" />
                        
                        <!-- Right pipe connection and flange -->
                        <rect x="46" y="24" width="12" height="16" rx="1.5" />
                        <line x1="40" y1="28" x2="46" y2="28" />
                        <line x1="40" y1="36" x2="46" y2="36" />
                        
                        <!-- Central flow meter body -->
                        <circle cx="32" cy="32" r="13" />
                        <circle cx="32" cy="32" r="9" stroke-dasharray="3 2" />
                        
                        <!-- Counter window inside -->
                        <rect x="25" y="30" width="14" height="5" rx="0.5" stroke-width="1.8" />
                        
                        <!-- Top connection wire loop -->
                        <path d="M32 19c0-3.5 2-5 5-5h3" stroke-linecap="round" />
                        <circle cx="40" cy="14" r="1.5" fill="currentColor" />
                      </svg>
                      <span [ngClass]="getTextSizeClass(device.todayTotal)" class="font-extrabold text-slate-800 dark:text-white leading-none truncate max-w-full">
                        {{ device.todayTotal | number:'1.0-3' }}
                      </span>
                      <span class="text-[9px] text-slate-400 font-semibold mt-0.5 shrink-0"></span>
                    </div>
                  </div>
                  <span class="text-[9.5px] font-bold text-slate-500 dark:text-slate-400 mt-2">Totalized Flow</span>
                </div>

                <!-- Gauge 2: Flow Rate (m³/h) -->
                <div class="flex flex-col items-center text-center w-full">
                  <div class="relative w-full aspect-square max-w-32 flex items-center justify-center mx-auto">
                    <!-- Circular Gauge Progress SVG -->
                    <svg class="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 112 112">
                      <circle cx="56" cy="56" r="46" stroke="currentColor" class="text-emerald-500 dark:text-emerald-400" stroke-width="4.5" fill="transparent" />
                    </svg>
                    
                    <!-- Inside Text & Icon -->
                    <div class="flex flex-col items-center justify-center px-1 w-full text-center select-none">
                      <!-- Detailed Dial Gauge Icon -->
                      <svg class="w-7 h-7 text-emerald-500 dark:text-emerald-400 mb-1 shrink-0" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="3.2">
                        <!-- Horizontal bottom pipe -->
                        <rect x="12" y="38" width="40" height="12" rx="1.5" />
                        <!-- Flanges -->
                        <line x1="20" y1="38" x2="20" y2="50" />
                        <line x1="44" y1="38" x2="44" y2="50" />
                        
                        <!-- Vertical neck -->
                        <line x1="32" y1="28" x2="32" y2="38" stroke-width="3.5" />
                        
                        <!-- Circular dial gauge -->
                        <circle cx="32" cy="17" r="11" />
                        
                        <!-- Gauge Needle pointer -->
                        <line x1="32" y1="17" x2="38" y2="11" stroke-linecap="round" />
                        <circle cx="32" cy="17" r="1.5" fill="currentColor" />
                        
                        <!-- Tick marks on gauge -->
                        <line x1="24" y1="17" x2="26" y2="17" />
                        <line x1="38" y1="17" x2="40" y2="17" />
                        <line x1="32" y1="9" x2="32" y2="11" />
                      </svg>
                      <span [ngClass]="getTextSizeClass(device.flowRate)" class="font-extrabold text-slate-800 dark:text-white leading-none truncate max-w-full">
                        {{ device.flowRate | number:'1.0-3' }}
                      </span>
                      <span class="text-[9px] text-slate-400 font-semibold mt-0.5 shrink-0"></span>
                    </div>
                  </div>
                  <span class="text-[9.5px] font-bold text-slate-500 dark:text-slate-400 mt-2">Flow Rate</span>
                </div>
              </div>
            } @else if (device.cardState === 'connecting') {
              <div class="my-6 py-6 w-full flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20 text-center relative z-10 h-32">
                <div class="w-7 h-7 shrink-0 border-2 border-slate-200 dark:border-slate-800 border-t-cyan-500 rounded-full animate-spin mb-2.5"></div>
                <span class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Connecting...</span>
              </div>
            } @else {
              <div class="my-6 py-6 w-full flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20 text-center relative z-10 h-32">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-7 h-7 text-rose-500/80 dark:text-rose-400/80 mb-1.5" viewBox="-2 -2 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M2 8a16 16 0 0 1 20 0" />
                  <path d="M5 11.5a11.5 11.5 0 0 1 14 0" />
                  <path d="M8.5 15a5 5 0 0 1 7 0" />
                  <path d="M12 20h.01" />
                  <path d="M1 1l22 22" />
                </svg>
                <span class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Device is Offline</span>
              </div>
            }

          </div>
        } @empty {
          <div class="col-span-full py-16 flex flex-col items-center justify-center text-center bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 rounded-3xl shadow-sm">
            <div class="w-16 h-16 bg-slate-100 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">No devices found</h3>
            <p class="text-sm text-slate-500 max-w-sm mt-2">We couldn't find any devices matching your search criteria. Please try adjusting your filters or search terms.</p>
            <button 
              (click)="searchQuery.set(''); selectedStatus.set('all'); selectedArea.set('all')" 
              class="mt-6 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Clear Filters
            </button>
          </div>
        }
      </div>

    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
})
export class DevicesComponent {
  private _state = inject(State);
  private _mqtt = inject(Mqtt);

  searchQuery = signal<string>('');
  selectedStatus = signal<string>('all');
  selectedArea = signal<string>('all');

  private router = inject(Router);
  gracePeriodActive = signal<boolean>(true);

  constructor() {
    const start = this._mqtt.connStartTime || Date.now();
    const elapsed = Date.now() - start;
    const remaining = Math.max(0, 30000 - elapsed);

    if (remaining > 0) {
      setTimeout(() => {
        this.gracePeriodActive.set(false);
      }, remaining);
    } else {
      this.gracePeriodActive.set(false);
    }
  }

  // Hardcoded areas list for filters
  areas = [
    'North Transmission Line',
    'Industrial Zone Direct',
    'Sector 4 Distribution',
    'Main Treatment Inlet',
    'South Booster Station'
  ];

  liveDevices = computed(() => {
    this._state.stateTrigger();
    const graceActive = this.gracePeriodActive();
    const list = this._state.devices_list.map(d => {
      const live = this._state.devices[d.id] || {};
      const isOnline = live.connected === 1;

      let cardState: 'online' | 'connecting' | 'offline' = 'offline';
      if (isOnline) {
        cardState = 'online';
      } else if (graceActive) {
        cardState = 'connecting';
      }

      return {
        ...d,
        flowRate: live.flow ?? 0,
        todayTotal: live.total ?? 0,
        status: isOnline ? 'online' : 'offline',
        cardState,
        updatedAt: live.time || d.updatedAt || ''
      };
    });

    return list.sort((a, b) => {
      const aOnline = a.status === 'online';
      const bOnline = b.status === 'online';

      if (aOnline && !bOnline) return -1;
      if (!aOnline && bOnline) return 1;

      return a.name.localeCompare(b.name);
    });
  });

  // Filtered devices selector
  filteredDevices = computed(() => {
    const searchTerms = this.searchQuery().toLowerCase().trim().split(/\s+/).filter(t => t);
    const status = this.selectedStatus();
    const areaFilter = this.selectedArea();

    return this.liveDevices().filter(dev => {
      const searchableText = [
        dev.name || '',
        String(dev.id || ''),
        dev.location || '',
        dev.area || ''
      ].join(' ').toLowerCase();

      const matchesSearch = searchTerms.length === 0 ||
        searchTerms.every(term => searchableText.includes(term));

      const matchesStatus = status === 'all' || dev.status === status;
      const matchesArea = areaFilter === 'all' || dev.area === areaFilter;

      return matchesSearch && matchesStatus && matchesArea;
    });
  });

  paginatedDevices = computed(() => {
    return this.filteredDevices();
  });

  statusBadgeClasses(status: string) {
    if (status === 'online') {
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
    } else {
      return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20';
    }
  }

  getTextSizeClass(value: number): string {
    const str = Math.round(value).toString();
    if (str.length <= 4) return 'text-[17px]';
    if (str.length <= 6) return 'text-[15px]';
    if (str.length <= 8) return 'text-[13px]';
    return 'text-[11px]';
  }

  // Calculate SVGs circular meter offset
  getGaugeOffset(val: number, max: number, radius: number = 46): number {
    const percent = Math.min(100, (val / max) * 100);
    const circ = 2 * Math.PI * radius;
    return circ - (percent / 100) * circ;
  }

  formatLastUpdated(dateStr: string): string {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return 'just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }



  openDetails(id: string) {
    this.router.navigate(['/devices', id]);
  }
}
