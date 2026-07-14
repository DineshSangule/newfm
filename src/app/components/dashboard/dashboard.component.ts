import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef, computed, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { State } from '../../services/state.service';
import { Mqtt } from '../../services/mqtt.service';
import { ThemeService } from '../../services/theme.service';
import * as echarts from 'echarts';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      
      <!-- Top Overview Stats Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <!-- CARD 1: Total Devices -->
        <div class="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 group">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Flow Meters</span>
              <h3 class="text-2xl font-bold text-slate-900 dark:text-white mt-1 group-hover:scale-105 transition-transform duration-300 origin-left">
                {{ stats().total }}
              </h3>
            </div>
            <div class="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-cyan-400 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
          </div>
          <div class="flex items-center gap-2 mt-4 text-[10px] text-slate-400">
            <span class="text-emerald-500 font-semibold flex items-center gap-0.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> {{ stats().online }} Active
            </span>
            <span>•</span>
            <span class="text-red-500 font-semibold">{{ stats().offline }} Offline</span>
          </div>
        </div>

        <!-- CARD 2: Today's Flow -->
        <div class="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 group">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Today's Volumetrics</span>
              <h3 class="text-2xl font-bold text-slate-900 dark:text-white mt-1 group-hover:scale-105 transition-transform duration-300 origin-left flex items-baseline gap-1">
                {{ stats().totalTodayFlow | number:'1.0-3' }} <span class="text-sm font-semibold text-slate-500"></span>
              </h3>
            </div>
            <div class="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0a2 2 0 01-2 2H6a2 2 0 01-2-2m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
          </div>    
          <div class="flex items-center gap-1.5 mt-4 text-[10px] text-emerald-500 font-semibold">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            <span>+4.2% from yesterday</span>
          </div>
        </div>

        <!-- CARD 3: Avg Flow Rate -->
        <div class="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 group">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average System Speed</span>
              <h3 class="text-2xl font-bold text-slate-900 dark:text-white mt-1 group-hover:scale-105 transition-transform duration-300 origin-left flex items-baseline gap-1">
                {{ stats().avgFlowRate | number:'1.0-3' }} <span class="text-sm font-semibold text-slate-500"></span>
              </h3>
            </div>
            <div class="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
          <div class="flex items-center gap-2 mt-4 text-[10px] text-slate-400">
            <span>Aggregated from all active terminals</span>
          </div>
        </div>

        <!-- CARD 4: Alarm Status -->
        <div class="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 group">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Incidents</span>
              <h3 class="text-2xl font-bold text-slate-900 dark:text-white mt-1 group-hover:scale-105 transition-transform duration-300 origin-left"
                  [ngClass]="{'text-red-500': stats().activeAlerts > 0}">
                {{ stats().activeAlerts }}
              </h3>
            </div>
            <div class="w-10 h-10 rounded-xl flex items-center justify-center"
                 [ngClass]="stats().activeAlerts > 0 ? 'bg-red-50 dark:bg-red-950/40 text-red-500' : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600'">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          </div>
          <div class="flex items-center gap-2 mt-4 text-[10px] text-slate-400">
            @if (stats().activeAlerts > 0) {
              <span class="text-red-500 font-semibold">Action required immediately</span>
            } @else {
              <span class="text-emerald-500 font-semibold">All telemetry normal</span>
            }
          </div>
        </div>

      </div>

      <!-- MAIN CHARTS PANEL -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Big Area Chart: System Flow Aggregation -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm lg:col-span-2">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h4 class="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">Active System Transmission Grid</h4>
              <p class="text-xs text-slate-400">Aggregated flow trends over the last 24 hours</p>
            </div>
            <span class="px-2.5 py-1 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-cyan-400 rounded-lg text-[10px] font-bold"></span>
          </div>
          <div #transmissionChart class="w-full h-80"></div>
        </div>

        <!-- Pie Chart: Status Breakdown -->
        <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm">
          <div>
            <h4 class="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">Communication Health</h4>
            <p class="text-xs text-slate-400">100 device status metrics</p>
          </div>
          <div #statusChart class="w-full h-80 mt-4"></div>
        </div>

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
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private _state = inject(State);
  private _mqtt = inject(Mqtt);
  private themeService = inject(ThemeService);

  stats = computed(() => {
    this._state.stateTrigger();
    const list = this._state.devices_list || [];
    const total = list.length;
    let online = 0;
    let offline = 0;
    let totalTodayFlow = 0;
    let totalCurrentFlowRate = 0;

    list.forEach(d => {
      const live = this._state.devices[d.id];
      if (live && live.connected === 1) {
        online++;
        totalTodayFlow += (live.total || 0);
        totalCurrentFlowRate += (live.flow || 0);
      } else {
        offline++;
      }
    });

    const avgFlowRate = online > 0 ? (totalCurrentFlowRate / online) : 0;
    const activeAlerts = offline;

    return {
      total,
      online,
      offline,
      totalTodayFlow,
      avgFlowRate,
      activeAlerts
    };
  });

  // Charts references
  @ViewChild('transmissionChart') transmissionChartRef!: ElementRef;
  @ViewChild('statusChart') statusChartRef!: ElementRef;

  private echartsInstances: echarts.ECharts[] = [];
  private resizeListener = () => this.resizeCharts();

  constructor() {
    // Watch for theme change and reload charts
    effect(() => {
      const currentTheme = this.themeService.theme();
      setTimeout(() => this.initializeCharts(currentTheme), 100);
    });
  }

  ngOnInit() {
    window.addEventListener('resize', this.resizeListener);
  }

  ngAfterViewInit() {
    // Initial load happens in theme effect to ensure correct layout on startup
  }

  ngOnDestroy() {
    window.removeEventListener('resize', this.resizeListener);
    this.destroyCharts();
  }

  private destroyCharts() {
    this.echartsInstances.forEach(instance => {
      instance.dispose();
    });
    this.echartsInstances = [];
  }

  private resizeCharts() {
    this.echartsInstances.forEach(instance => instance.resize());
  }

  private initializeCharts(theme: 'light' | 'dark') {
    this.destroyCharts();
    const isDark = theme === 'dark';
    const textThemeColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? '#1e293b' : '#e2e8f0';

    // 1. TRANSMISSION CHART (System Flow Over Last 24 Hours)
    if (this.transmissionChartRef) {
      const inst = echarts.init(this.transmissionChartRef.nativeElement);
      const opt: echarts.EChartsOption = {
        backgroundColor: 'transparent',
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'line' }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          top: '8%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'],
          axisLine: { lineStyle: { color: gridColor } },
          axisLabel: { color: textThemeColor, fontSize: 10 }
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: gridColor } },
          axisLine: { show: false },
          axisLabel: { color: textThemeColor, fontSize: 10 }
        },
        series: [
          {
            name: 'Flow Aggregation',
            type: 'line',
            smooth: true,
            symbol: 'none',
            lineStyle: {
              width: 3,
              color: isDark ? '#06b6d4' : '#2563eb'
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: isDark ? 'rgba(6, 182, 212, 0.4)' : 'rgba(37, 99, 235, 0.25)' },
                { offset: 1, color: isDark ? 'rgba(6, 182, 212, 0)' : 'rgba(37, 99, 235, 0)' }
              ])
            },
            data: [2100, 1950, 2450, 3900, 4200, 3800, 3100, 2500]
          }
        ]
      };
      inst.setOption(opt);
      this.echartsInstances.push(inst);
    }

    // 2. STATUS BREAKDOWN (Pie Chart)
    if (this.statusChartRef) {
      const inst = echarts.init(this.statusChartRef.nativeElement);
      const devStats = this.stats();
      const opt: echarts.EChartsOption = {
        backgroundColor: 'transparent',
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'horizontal',
          bottom: '0',
          textStyle: { color: textThemeColor, fontSize: 10 },
          itemWidth: 10,
          itemHeight: 10
        },
        series: [
          {
            name: 'Devices Status',
            type: 'pie',
            radius: ['45%', '70%'],
            center: ['50%', '45%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 8,
              borderColor: isDark ? '#0f172a' : '#ffffff',
              borderWidth: 2
            },
            label: { show: false },
            emphasis: {
              label: {
                show: true,
                fontSize: 12,
                fontWeight: 'bold',
                color: isDark ? '#ffffff' : '#000000'
              }
            },
            data: [
              { value: devStats.online, name: 'Online', itemStyle: { color: '#10b981' } },
              { value: devStats.offline, name: 'Offline', itemStyle: { color: '#ef4444' } }
            ]
          }
        ]
      };
      inst.setOption(opt);
      this.echartsInstances.push(inst);
    }
  }
}
