import { Component, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Rest } from '../../services/rest.service';
import { State } from '../../services/state.service';
import { Mqtt } from '../../services/mqtt.service';
import { ToastService } from '../../services/toast.service'; // global toast helper

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="relative min-h-screen w-full flex items-center justify-center bg-slate-100 dark:bg-slate-950 overflow-hidden font-sans">
      <!-- Full Page Background Image with Overlay -->
      <div 
        class="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-10000 scale-105"
        style="background-image: url('login_bg.png');">
      </div>
      <div class="absolute inset-0 bg-slate-100/40 dark:bg-gradient-to-tr dark:from-slate-950 dark:via-slate-950/80 dark:to-blue-950/40 backdrop-blur-[6px]"></div>

      <!-- Animated background grid -->
      <div class="absolute inset-0 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 dark:opacity-30"></div>

      <!-- Centered Login Container -->
      <div class="relative z-10 w-full max-w-md px-4">
        
        <!-- Logo Header -->
        <div class="flex flex-col items-center mb-8">
          <img src="logo.png" alt="Agromation India Logo" class="w-20 h-20 object-contain mb-4 drop-shadow-[0_0_15px_rgba(25,201,232,0.3)] hover:scale-105 transition-transform duration-300" />
          <h1 class="text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-mono dark:bg-clip-text dark:text-transparent dark:bg-gradient-to-r dark:from-white dark:via-slate-200 dark:to-cyan-300">
            AGROMATIONINDIA
          </h1>
          <p class="text-slate-500 dark:text-slate-400 text-xs tracking-widest mt-1.5 uppercase">Enterprise Flow Intelligence</p>
        </div>

        <!-- Glass Login Card -->
        <div class="w-full bg-white/60 dark:bg-slate-900/75 border border-white/60 dark:border-slate-800/80 backdrop-blur-xl shadow-2xl rounded-3xl p-8 relative overflow-hidden group">
          <!-- Glass Reflection Highlight -->
          <div class="absolute -inset-px bg-gradient-to-r from-blue-500/5 to-cyan-500/5 dark:from-blue-500/10 dark:to-cyan-500/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>

          <div class="mb-6 text-center">
            <h2 class="text-xl font-semibold text-slate-900 dark:text-white">Welcome Back</h2>
            <p class="text-slate-500 dark:text-slate-400 text-sm mt-1">Please enter your credentials to login</p>
          </div>

          <form (submit)="onSubmit($event)" class="space-y-5">
            <!-- Username Field -->
            <div class="space-y-1.5">
              <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Username</label>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 dark:text-slate-400">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </span>
                <input 
                  type="text" 
                  name="username" 
                  [(ngModel)]="username"
                  required
                  placeholder="Username"
                  class="w-full pl-11 pr-4 py-3 bg-white/70 dark:bg-slate-950/60 border border-white/50 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all text-sm"
                />
              </div>
            </div>

            <!-- Password Field -->
            <div class="space-y-1.5">
              <div class="flex justify-between items-center">
                <label class="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Password</label>
                <a href="javascript:void(0)" class="text-xs text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 dark:hover:text-cyan-300 hover:underline transition-all">Forgot password?</a>
              </div>
              <div class="relative">
                <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 dark:text-slate-400">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </span>
                <input 
                  type="password" 
                  name="password" 
                  [(ngModel)]="password"
                  required
                  placeholder="••••••••"
                  class="w-full pl-11 pr-4 py-3 bg-white/70 dark:bg-slate-950/60 border border-white/50 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all text-sm"
                />
              </div>
            </div>



            <!-- Submit Button -->
            <button 
              type="submit"
              [disabled]="isLoading()"
              class="w-full relative py-3 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold text-sm hover:from-blue-500 hover:to-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 shadow-lg shadow-cyan-500/20 active:scale-[0.98] transition-all duration-150 overflow-hidden disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              <span class="relative z-10 flex items-center justify-center gap-1.5">
                @if (isLoading()) {
                  <svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                } @else {
                  Sign In to Dashboard
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                }
              </span>
            </button>
          </form>

          <!-- Error Alert (If credentials wrong) -->
          @if (errorMsg()) {
            <div class="mt-4 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-300 text-xs rounded-xl text-center">
              {{ errorMsg() }}
            </div>
          }
        </div>

        <!-- Footer -->
        <div class="text-center mt-8 text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
          <p>© 2026 Agromation India IoT. All Rights Reserved.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  rememberMe = true;
  errorMsg = signal<string>('');
  isLoading = signal<boolean>(false);

  private router = inject(Router);
  private _rest = inject(Rest);
  private _state = inject(State);
  private _mqtt = inject(Mqtt);
  private toastService = inject(ToastService);

  onSubmit(event: Event) {
    event.preventDefault();
    if (!this.username.trim() || !this.password.trim()) {
      this.errorMsg.set('Username and Password are required.');
      this.toastService.error('Username and Password are required.');
      return;
    }

    this.isLoading.set(true);

    const timeoutId = setTimeout(() => {
      if (this.isLoading()) {
        loginSubscription.unsubscribe();
        this.isLoading.set(false);
        const timeoutMsg = 'Connection timed out. Please try again.';
        this.errorMsg.set(timeoutMsg);
        this.toastService.error(timeoutMsg);
      }
    }, 30000);

    const loginSubscription = this._rest.login({ username: this.username, password: this.password }).subscribe(
      (res: any) => {
        clearTimeout(timeoutId);
        //  console.log('Login Response:', res);
        const user = res?.data || res;
        const token = user?.token || res?.token;
        const username = user?.username || res?.username || this.username;
        const id = user?.id || user?.userId || res?.id || '';

        if (token) {
          this._state.setToken(token);
          localStorage.setItem('username', username);
          localStorage.setItem('id', String(id));
          window.location.reload();
          this.isLoading.set(false);
          this.toastService.success('Login successful. Welcome back!');
          this.router.navigate(['/devices']);

        } else {
          this.isLoading.set(false);
          this.errorMsg.set('Invalid response from server. Missing token.');
          this.toastService.error('Invalid response from server. Missing token.');
        }
      },
      (err: any) => {
        clearTimeout(timeoutId);
        console.error('Login error:', err);
        this.isLoading.set(false);
        const msg = err.error?.message || 'Invalid credentials or server error.';
        this.errorMsg.set(msg);
        this.toastService.error(msg);
      }
    );
  }
}
