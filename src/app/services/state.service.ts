import { Injectable, signal } from '@angular/core';

class CustomJwtHelper {
  decodeToken(token: string) {
    try {
      const parts = token.split('.');
      if (parts.length < 2) return null;
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  }

  isTokenExpired(token: string): boolean {
    const decoded = this.decodeToken(token);
    if (!decoded || !decoded.exp) return false;
    const now = Math.floor(Date.now() / 1000);
    return decoded.exp < now;
  }
}

const helper = new CustomJwtHelper();
@Injectable({
    providedIn: 'root'
})
export class State {

    objectKeys = Object.keys;
    mqtt_conn: { [key: string]: any } = {};
    token: string | null | undefined;
    decodedToken;
    devices_list: any[] = [];
    devices: { [id: string]: any } = {};
    stateTrigger = signal<number>(0);

    triggerUpdate() {
        this.stateTrigger.update(v => v + 1);
    }

    constructor() {
        const storedToken = localStorage.getItem("token");
        if (!this.token && storedToken) {
            this.token = storedToken;
            this.decodedToken = helper.decodeToken(this.token);

        }
    }

    isLogin(): boolean {
        return !!this.token;
    }

    setToken(token: string) {
        this.token = token;
        localStorage.setItem("token", token);
        this.decodedToken = helper.decodeToken(token);

    }

    clearToken() {
        this.token = null;
        this.decodedToken = null;
        localStorage.removeItem("token");
    }

    isTokenValid(): boolean {
        if (!this.token) return false;
        return !helper.isTokenExpired(this.token);
    }
}
