import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm max-w-2xl mx-auto space-y-6 text-xs text-slate-800 dark:text-slate-200">
      
      <div class="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div class="w-16 h-16 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 p-0.5 shadow-md flex items-center justify-center text-xl font-bold text-white">
          AD
        </div>
        <div>
          <h3 class="text-base font-bold text-slate-900 dark:text-white">Admin User</h3>
          <p class="text-xs text-slate-400 mt-0.5">System Administrator • agromationindia.com</p>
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
export class ProfileComponent { }
