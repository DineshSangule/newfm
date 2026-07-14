import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      @for (toast of toastService.messages(); track toast.id) {
        <div 
          class="pointer-events-auto flex items-center p-4 mb-2 text-sm rounded-2xl shadow-lg border backdrop-blur-md transition-all duration-300 animate-slide-in"
          [ngClass]="{
            'bg-green-50/90 border-green-200/50 text-green-800 dark:bg-green-950/80 dark:border-green-900/50 dark:text-green-300': toast.type === 'success',
            'bg-red-50/90 border-red-200/50 text-red-800 dark:bg-red-950/80 dark:border-red-900/50 dark:text-red-300': toast.type === 'error',
            'bg-blue-50/90 border-blue-200/50 text-blue-800 dark:bg-blue-950/80 dark:border-blue-900/50 dark:text-blue-300': toast.type === 'info'
          }"
          role="alert"
        >
          <div class="ms-3 text-sm font-medium pr-4">
            {{ toast.message }}
          </div>
          <button 
            type="button" 
            class="ms-auto -mx-1.5 -my-1.5 rounded-lg focus:ring-2 focus:ring-slate-400 p-1.5 inline-flex items-center justify-center h-8 w-8 opacity-70 hover:opacity-100 transition-opacity"
            [ngClass]="{
              'hover:bg-green-100 dark:hover:bg-green-900 text-green-600 dark:text-green-400': toast.type === 'success',
              'hover:bg-red-100 dark:hover:bg-red-900 text-red-600 dark:text-red-400': toast.type === 'error',
              'hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-600 dark:text-blue-400': toast.type === 'info'
            }"
            (click)="toastService.remove(toast.id)"
          >
            <span class="sr-only">Close</span>
            <svg class="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
              <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    .animate-slide-in {
      animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
  `]
})
export class ToastComponent {
  toastService = inject(ToastService);
}
