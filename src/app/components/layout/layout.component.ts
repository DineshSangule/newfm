import { Component, signal, effect, computed, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../services/theme.service';
import { MockDataService } from '../../services/mock-data.service';
import { Mqtt } from '../../services/mqtt.service';
import { State } from '../../services/state.service';
import { filter } from 'rxjs/operators';

interface SidebarItem {
  label: string;
  route: string;
  iconPath: string;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 font-sans">
      
      <!-- SIDEBAR - Desktop -->
      <aside 
        (mouseenter)="sidebarExpanded.set(true)"
        (mouseleave)="sidebarExpanded.set(false)"
        class="hidden lg:flex flex-col border-r border-slate-900 dark:border-[#0a111a] bg-[#0f172a] dark:bg-[#060D17] shrink-0 text-slate-400 transition-all duration-300 ease-in-out z-30 sticky top-0 h-screen"
        [class.w-64]="sidebarOpen()"
        [class.w-16]="!sidebarOpen()"
      >
        <!-- Sidebar Brand Logo -->
        <div class="h-16 flex items-center gap-3 border-b border-slate-800/55 overflow-hidden transition-all duration-300"
             [ngClass]="sidebarOpen() ? 'px-6' : 'justify-center px-2'">
          <img src="logo.png" alt="Agromation India" class="w-10 h-10 object-contain shrink-0" />
          <span class="text-sm font-bold tracking-wider uppercase font-mono text-white transition-all duration-300" [ngClass]="sidebarOpen() ? 'opacity-100 w-auto' : 'opacity-0 w-0 hidden'">AGROMATIONINDIA</span>
        </div>

        <!-- Sidebar Navigation List -->
        <nav class="flex-1 py-6 space-y-1 overflow-hidden transition-all duration-300" [ngClass]="sidebarOpen() ? 'px-4' : 'px-2'">
          @for (item of navItems; track item.label) {
            <a 
              [routerLink]="[item.route]" 
              routerLinkActive="bg-cyan-500/10 text-cyan-400 font-semibold border-l-4 border-cyan-500"
              [routerLinkActiveOptions]="{exact: item.route === '/dashboard'}"
              class="flex items-center gap-3 py-3 text-sm text-slate-400 hover:bg-slate-900 hover:text-white rounded-xl transition-all duration-300 cursor-pointer overflow-hidden whitespace-nowrap"
              [ngClass]="sidebarOpen() ? 'justify-start px-4' : 'justify-center px-0'"
              [title]="sidebarOpen() ? '' : item.label"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="item.iconPath" />
              </svg>
              <span class="transition-all duration-300" [ngClass]="sidebarOpen() ? 'opacity-100 w-auto ml-1' : 'opacity-0 w-0 pointer-events-none'">
                {{ item.label }}
              </span>
            </a>
          }
        </nav>

        <!-- Sidebar User Footer -->
        <div class="p-4 border-t border-slate-800/55 transition-all duration-300" [ngClass]="sidebarOpen() ? 'px-4' : 'px-2'">
          <button 
            (click)="onLogout()"
            class="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-900/60 hover:bg-red-950/20 text-slate-400 hover:text-red-400 rounded-xl transition-all text-xs font-semibold border border-slate-850 cursor-pointer overflow-hidden whitespace-nowrap"
            [ngClass]="sidebarOpen() ? 'px-4' : 'px-0'"
            [title]="sidebarOpen() ? '' : 'Sign Out'"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span class="transition-all duration-300" [ngClass]="sidebarOpen() ? 'opacity-100 w-auto' : 'opacity-0 w-0 pointer-events-none'">
              Sign Out
            </span>
          </button>
        </div>
      </aside>

      <!-- MOBILE SIDEBAR DRAWER -->
      @if (mobileSidebarOpen()) {
        <div class="fixed inset-0 z-50 flex lg:hidden bg-slate-950/60 backdrop-blur-sm" (click)="toggleMobileSidebar()">
          <div class="w-64 h-full flex flex-col bg-[#0f172a] dark:bg-[#060D17] border-r border-slate-900 dark:border-[#0a111a] text-slate-400" (click)="$event.stopPropagation()">
            <div class="h-16 flex items-center justify-between px-6 border-b border-slate-800/55">
              <div class="flex items-center gap-3">
                <img src="logo.png" alt="Agromation India" class="w-9 h-9 object-contain" />
                <span class="text-sm font-bold tracking-wider uppercase font-mono text-white">AGROMATIONINDIA</span>
              </div>
              <button (click)="toggleMobileSidebar()" class="text-slate-400 hover:text-white cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <nav class="flex-1 px-4 py-4 space-y-1 overflow-hidden">
              @for (item of navItems; track item.label) {
                <a 
                  [routerLink]="[item.route]" 
                  routerLinkActive="bg-cyan-500/10 text-cyan-400 font-semibold pl-3 border-l-4 border-cyan-500"
                  [routerLinkActiveOptions]="{exact: item.route === '/dashboard'}"
                  (click)="toggleMobileSidebar()"
                  class="flex items-center gap-3 px-4 py-3 text-sm text-slate-400 hover:bg-slate-900 hover:text-white rounded-xl transition-all cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="item.iconPath" />
                  </svg>
                  <span>{{ item.label }}</span>
                </a>
              }
            </nav>
            <div class="p-4 border-t border-slate-800/55">
              <button 
                (click)="onLogout()"
                class="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900/60 hover:bg-red-950/20 text-slate-400 hover:text-red-400 rounded-xl transition-all text-xs font-semibold border border-slate-850 cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      }

      <!-- MAIN PAGE FRAME -->
      <div class="flex-1 flex flex-col min-w-0">
        
        <!-- HEADER -->
        <header class="h-16 flex items-center justify-between px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800/80 sticky top-0 z-40">
          
          <!-- Left Header: Mobile Toggle, Desktop Pin Toggle & Page Title -->
          <div class="flex items-center gap-4">
            <button 
              (click)="toggleMobileSidebar()"
              class="block lg:hidden p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            
            <!-- Desktop Sidebar Pin Toggle -->
            <button 
              (click)="toggleSidebarPin()"
              class="hidden lg:block p-1.5 rounded-lg text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
              [title]="sidebarPinned() ? 'Collapse Sidebar' : 'Pin Sidebar Open'"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 transition-transform duration-300"
                   [class.rotate-180]="sidebarPinned()"
                   fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
            </button>

            <h2 class="text-lg font-semibold tracking-tight text-slate-900 dark:text-white capitalize">
              {{ currentPageTitle() }}
            </h2>
          </div>

          <!-- Right Header: Time, Alert counters, Theme Toggle, Profile -->
          <div class="flex items-center gap-4">


            <!-- Theme Toggle Switch -->
            <button 
              (click)="toggleTheme()"
              aria-label="Toggle Theme"
              class="relative flex items-center p-0.5 rounded-full bg-slate-200 dark:bg-slate-800/80 border border-slate-300/50 dark:border-slate-700/50 transition-colors cursor-pointer mr-1"
            >
              <!-- Sliding Background -->
              <div class="absolute left-0.5 w-6 h-6 bg-white dark:bg-slate-700 rounded-full shadow-sm transition-transform duration-300 ease-in-out"
                   [ngClass]="themeService.theme() === 'dark' ? 'translate-x-[24px]' : 'translate-x-0'">
              </div>
              
              <!-- Sun Icon -->
              <div class="relative z-10 w-6 h-6 flex items-center justify-center transition-colors duration-300"
                   [ngClass]="themeService.theme() === 'light' ? 'text-amber-500' : 'text-slate-400'">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 9H3m3.343-5.657l.707.707m2.828 9.9a5 5 0 11-7.07 0l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>

              <!-- Moon Icon -->
              <div class="relative z-10 w-6 h-6 flex items-center justify-center transition-colors duration-300"
                   [ngClass]="themeService.theme() === 'dark' ? 'text-cyan-400' : 'text-slate-500'">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              </div>
            </button>

            <!-- User Avatar & Profile Link -->
            <a 
              routerLink="/profile" 
              class="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800 cursor-pointer group"
            >
              <div class="w-8.5 h-8.5 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 p-0.5 shadow-sm">
                <div class="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-xs font-bold text-white uppercase">
                  AD
                </div>
              </div>
              <div class="hidden sm:flex flex-col text-left">
                <span class="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-cyan-500 transition-colors">Admin User</span>
                <span class="text-[9px] text-slate-500 font-medium">Administrator</span>
              </div>
            </a>
          </div>
        </header>

        <!-- CONTENT AREA -->
        <main class="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950 relative">
          <!-- Radial light glow background in dark mode -->
          <div class="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 dark:bg-cyan-500/2 rounded-full blur-3xl pointer-events-none"></div>
          <div class="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 dark:bg-blue-500/2 rounded-full blur-3xl pointer-events-none"></div>
          
          <div class="relative z-10 w-full">
            <router-outlet />
          </div>
        </main>

        <!-- FOOTER -->
        <footer class="h-10 flex items-center justify-between px-6 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800/80 text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
          <span></span>
          <span>System Status: <span class="text-emerald-500 font-semibold">● ONLINE</span></span>
        </footer>
      </div>

      <!-- LOGOUT CONFIRMATION MODAL -->
      @if (showLogoutModal()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in" (click)="cancelLogout()">
          <div class="relative w-full max-w-md bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-md animate-zoom-in text-center" (click)="$event.stopPropagation()">
            
            <!-- Icon -->
            <div class="mx-auto w-16 h-16 flex items-center justify-center rounded-full bg-red-500/10 dark:bg-red-500/20 text-red-500 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </div>

            <!-- Title & Description -->
            <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-2">Sign Out</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400 mb-6">Are you sure you want to sign out? You will need to log back in to access the system.</p>

            <!-- Actions -->
            <div class="flex items-center gap-3">
              <button 
                (click)="cancelLogout()"
                class="flex-1 py-3 px-4 rounded-2xl border border-slate-250 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button 
                (click)="confirmLogout()"
                class="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-500 text-white font-semibold text-sm hover:from-red-500 hover:to-rose-400 focus:outline-none shadow-lg shadow-red-500/20 active:scale-[0.98] transition-all cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      }

    </div>
  `,
  styles: [`
    @keyframes swing {
      0%, 100% { transform: rotate(0); }
      10%, 30%, 50%, 70%, 90% { transform: rotate(3deg); }
      20%, 40%, 60%, 80% { transform: rotate(-3deg); }
    }
    .animate-swing:hover {
      animation: swing 0.8s ease-in-out infinite;
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes zoomIn {
      from { transform: scale(0.95); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    .animate-fade-in {
      animation: fadeIn 0.15s ease-out forwards;
    }
    .animate-zoom-in {
      animation: zoomIn 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    }
  `]
})
export class LayoutComponent implements OnInit, OnDestroy {
  sidebarExpanded = signal<boolean>(false);
  sidebarPinned = signal<boolean>(false);
  sidebarOpen = computed(() => this.sidebarExpanded() || this.sidebarPinned());
  mobileSidebarOpen = signal<boolean>(false);
  showLogoutModal = signal<boolean>(false);

  readonly navItems: SidebarItem[] = [
    {
      label: 'Devices',
      route: '/devices',
      iconPath: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10'
    }
    /*
    {
      label: 'Dashboard',
      route: '/dashboard',
      iconPath: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z'
    },

    {
      label: 'Reports',
      route: '/reports',
      iconPath: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
    }
      */
  ];

  currentPageTitle = signal<string>('Devices');


  constructor(
    public themeService: ThemeService,
    private mockService: MockDataService,
    private router: Router,
    private _mqtt: Mqtt,
    private _state: State
  ) {
    // Sync current page title based on routing
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const currentRoute = event.urlAfterRedirects || event.url;
      const found = this.navItems.find(item => item.route === currentRoute || (currentRoute.startsWith(item.route) && item.route !== '/dashboard'));
      if (found) {
        this.currentPageTitle.set(found.label);
      } else if (currentRoute.includes('/profile')) {
        this.currentPageTitle.set('Profile');
      } else {
        this.currentPageTitle.set('AgromationIndia System');
      }
    });
  }

  ngOnInit() {
  }

  ngOnDestroy() {
  }


  toggleSidebarPin() {
    this.sidebarPinned.update(p => !p);
  }

  toggleMobileSidebar() {
    this.mobileSidebarOpen.update(v => !v);
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }

  onLogout() {
    this.showLogoutModal.set(true);
  }

  confirmLogout() {
    this.showLogoutModal.set(false);
    this._state.clearToken();
    this._mqtt.disconnect();
    localStorage.removeItem('isAuthenticated');
    this.router.navigate(['/login']);
  }

  cancelLogout() {
    this.showLogoutModal.set(false);
  }
}
