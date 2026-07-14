import { Injectable, signal } from '@angular/core';

export interface FlowDevice {
  id: string;
  name: string;
  location: string;
  area: string;
  flowRate: number; // in m³/h
  totalizedFlow: number; // in m³
  status: 'online' | 'offline' | 'warning' | 'lost';
  communicationStatus: 'excellent' | 'good' | 'poor' | 'none';
  imei: string;
  simNumber: string;
  firmwareVersion: string;
  lastUpdated: string;
  runningStatus: 'running' | 'idle' | 'fault';
  signalStrength: number; // in dBm (e.g. -60 to -110)
  batteryLevel?: number; // percentage
  todayTotal: number; // in m³
}

@Injectable({
  providedIn: 'root'
})
export class MockDataService {
  private readonly devices = signal<FlowDevice[]>([]);

  constructor() {
    this.generateMockDevices();
    this.startLiveUpdates();
  }

  // Get all devices
  getDevices() {
    return this.devices;
  }

  // Find single device
  getDeviceById(id: string): FlowDevice | undefined {
    return this.devices().find(d => d.id === id);
  }

  // Generate 100 devices
  private generateMockDevices() {
    const areas = ['North Transmission Line', 'Industrial Zone Direct', 'Sector 4 Distribution', 'Main Treatment Inlet', 'South Booster Station'];
    const locations = ['Chamber 12B', 'Gate Valve 3', 'Inlet Pipe A', 'Discharge Line 2', 'Manifold 5', 'Bypass Loop C'];
    const statuses: ('online' | 'offline')[] = ['online', 'online', 'online', 'online', 'offline', 'offline'];
    const runningStatuses: ('running' | 'idle' | 'fault')[] = ['running', 'running', 'idle', 'fault'];
    const firmwares = ['v3.1.2', 'v3.2.0', 'v2.8.9', 'v3.0.5'];

    const devList: FlowDevice[] = [];

    for (let i = 1; i <= 100; i++) {
      const id = `FM-${100 + i}`;
      const area = areas[i % areas.length];
      const loc = locations[i % locations.length] + ` (${area.split(' ')[0]})`;
      const status = statuses[i % statuses.length];
      const runningStatus = status === 'online' ? 'running' : 'idle';
      
      let flowRate = 0;
      if (status === 'online') {
        flowRate = Math.round((40 + Math.random() * 320) * 10) / 10; // 40 to 360 m³/h
      }

      const totalizedFlow = Math.round((5000 + i * 450 + Math.random() * 2000) * 10) / 10;
      const todayTotal = Math.round((100 + Math.random() * 300) * 10) / 10;

      let comm: 'excellent' | 'good' | 'poor' | 'none' = 'none';
      let signalStrength = -115;
      if (status === 'online') {
        comm = Math.random() > 0.4 ? 'excellent' : 'good';
        signalStrength = Math.round(-65 - Math.random() * 15);
      } else {
        comm = 'none';
        signalStrength = -110;
      }

      devList.push({
        id,
        name: `Water Meter ${i.toString().padStart(3, '0')}`,
        location: loc,
        area,
        flowRate,
        totalizedFlow,
        status,
        communicationStatus: comm,
        imei: `86129402${Math.floor(1000000 + Math.random() * 9000000)}`,
        simNumber: `89911802${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        firmwareVersion: firmwares[i % firmwares.length],
        lastUpdated: new Date(Date.now() - (status === 'offline' ? 24 * 3600000 : 30000)).toISOString(),
        runningStatus,
        signalStrength,
        batteryLevel: Math.floor(45 + Math.random() * 55),
        todayTotal
      });
    }

    this.devices.set(devList);
  }

  // Update flow rates and totals live every few seconds to make the UI feel "alive"
  private startLiveUpdates() {
    setInterval(() => {
      this.devices.update(list => {
        return list.map(dev => {
          if (dev.status === 'online') {
            // Slight change in flow rate
            const delta = (Math.random() - 0.5) * 10;
            let newRate = Math.max(10, dev.flowRate + delta);
            newRate = Math.round(newRate * 10) / 10;
            
            // Increment totalized flow
            const flowPerSecond = newRate / 3600; // rate in m³/h to m³/s
            const addFlow = flowPerSecond * 4; // updated every 4s
            
            return {
              ...dev,
              flowRate: newRate,
              totalizedFlow: Math.round((dev.totalizedFlow + addFlow) * 10) / 10,
              todayTotal: Math.round((dev.todayTotal + addFlow) * 10) / 10,
              lastUpdated: new Date().toISOString()
            };
          }
          return dev;
        });
      });
    }, 4000);
  }

  // Generate historical data arrays for Apache ECharts
  getHistoricalData(deviceId: string) {
    const dev = this.getDeviceById(deviceId);
    const baseRate = dev ? dev.flowRate : 150;
    
    // 1. Real-time trend (last 10 updates)
    const realTimeX: string[] = [];
    const realTimeY: number[] = [];
    for (let i = 9; i >= 0; i--) {
      const d = new Date(Date.now() - i * 5000);
      realTimeX.push(d.toLocaleTimeString());
      realTimeY.push(Math.round((baseRate + (Math.random() - 0.5) * 15) * 10) / 10);
    }

    // 2. Hourly flow (last 24 hours)
    const hourlyX: string[] = [];
    const hourlyY: number[] = [];
    for (let i = 23; i >= 0; i--) {
      const d = new Date(Date.now() - i * 3600000);
      hourlyX.push(`${d.getHours()}:00`);
      // Simulating daytime peak
      const multiplier = (d.getHours() > 8 && d.getHours() < 18) ? 1.5 : 0.7;
      hourlyY.push(Math.round((baseRate * multiplier + (Math.random() - 0.5) * 30) * 10) / 10);
    }

    // 3. Daily Consumption (last 30 days) - Area Chart
    const dailyX: string[] = [];
    const dailyY: number[] = [];
    const dailyTotalTrend: number[] = [];
    let cumulative = dev ? dev.totalizedFlow - 8000 : 12000;
    for (let i = 29; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      dailyX.push(d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
      const dailyUsage = Math.round((1200 + Math.random() * 600) * 10) / 10;
      dailyY.push(dailyUsage);
      cumulative += dailyUsage;
      dailyTotalTrend.push(Math.round(cumulative * 10) / 10);
    }

    // 4. Weekly Consumption (last 12 weeks)
    const weeklyX: string[] = [];
    const weeklyY: number[] = [];
    for (let i = 11; i >= 0; i--) {
      weeklyX.push(`Wk -${i}`);
      weeklyY.push(Math.round((8000 + Math.random() * 4000)));
    }

    // 5. Monthly Consumption (last 12 months)
    const monthlyX = ['Jul 25', 'Aug 25', 'Sep 25', 'Oct 25', 'Nov 25', 'Dec 25', 'Jan 26', 'Feb 26', 'Mar 26', 'Apr 26', 'May 26', 'Jun 26'];
    const monthlyYDomestic: number[] = [];
    const monthlyYIndustrial: number[] = [];
    for (let i = 0; i < 12; i++) {
      monthlyYDomestic.push(Math.round(35000 + Math.random() * 15000));
      monthlyYIndustrial.push(Math.round(60000 + Math.random() * 25000));
    }

    return {
      realTime: { x: realTimeX, y: realTimeY },
      hourly: { x: hourlyX, y: hourlyY },
      daily: { x: dailyX, y: dailyY, totalTrend: dailyTotalTrend },
      weekly: { x: weeklyX, y: weeklyY },
      monthly: { x: monthlyX, domestic: monthlyYDomestic, industrial: monthlyYIndustrial }
    };
  }

  // Generate general system stats for top dashboard cards
  getSystemStats() {
    const list = this.devices();
    const total = list.length;
    const online = list.filter(d => d.status === 'online').length;
    const offline = list.filter(d => d.status === 'offline').length;
    const warning = list.filter(d => d.status === 'warning').length;
    const lost = list.filter(d => d.status === 'lost').length;

    const totalTodayFlow = Math.round(list.reduce((sum, d) => sum + d.todayTotal, 0) * 10) / 10;
    const totalMonthlyFlow = Math.round((totalTodayFlow * 30.5 + 45000) * 10) / 10;
    const activeAlerts = list.filter(d => d.status === 'warning' || d.status === 'lost').length * 2;
    const avgFlowRate = Math.round((list.reduce((sum, d) => sum + d.flowRate, 0) / (online || 1)) * 10) / 10;

    return {
      total,
      online,
      offline,
      warning,
      lost,
      totalTodayFlow,
      totalMonthlyFlow,
      activeAlerts,
      avgFlowRate
    };
  }
}
