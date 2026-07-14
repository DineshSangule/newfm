import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  readonly theme = signal<'light' | 'dark'>('light');

  constructor() {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      this.theme.set(savedTheme);
    } else {
      this.theme.set('light'); // Light mode by default
    }

    // Effect to apply the dark class to html document and save to localStorage
    effect(() => {
      const current = this.theme();
      const root = document.documentElement;
      if (current === 'dark') {
        root.classList.add('dark');
        root.style.colorScheme = 'dark';
      } else {
        root.classList.remove('dark');
        root.style.colorScheme = 'light';
      }
      localStorage.setItem('theme', current);
    });
  }

  toggleTheme() {
    const root = document.documentElement;
    root.classList.add('no-transitions');
    
    this.theme.update(t => t === 'light' ? 'dark' : 'light');

    // Remove the class after a tiny delay to allow the DOM to update without transitions
    setTimeout(() => {
      root.classList.remove('no-transitions');
    }, 50);
  }
}
