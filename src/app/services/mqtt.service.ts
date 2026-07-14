import { Injectable } from '@angular/core';
import mqtt from 'mqtt';
import { Observable, Subject } from 'rxjs';
import { Rest } from './rest.service';
import { State } from './state.service';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class Mqtt {
    searchTerm: string = '';
    username: string = '';
    private socket: mqtt.MqttClient | null = null;
    connected = false;
    connectedList: { [k: string]: any } = {};
    id: string = '';
    connStartTime: number = Date.now();

    private protocal = document.location.protocol == 'https:' ? 'wss' : 'ws';
    private url = this.protocal + `://connect.shreeiot.com/mqtt/`;
    constructor(
        private _rest: Rest,
        private _state: State,
        private _router: Router
    ) {
        this.initMqtt();
    }

    initMqtt() {
        if (this.socket) return;
        try {
            this.username = localStorage.getItem('username') || '';
            this.id = localStorage.getItem('id') || '';

            if (!this.username || !this._state.token) {
                console.warn('MQTT skipped: missing username or token');
                return;
            }

            this.socket = mqtt.connect(this.url, {
                clientId: `user::${this.id}::${this.username}::fm::${Math.random().toString(36).substring(2, 8)}`,
                username: this.username,
                password: this._state.token,
            });

            this.socket.on('connect', () => {
                this.connected = true;
                console.log(' MQTT connected');
            });

            this.socket.on('error', (err: any) => {
                console.error('MQTT Error:', err);
            });

            this.socket.on('close', () => {
                this.connected = false;
                console.warn(' MQTT Disconnected');
            });
        } catch (e) {
            console.error('Failed to init MQTT:', e);
        }
    }

    get AllDevices() {
        const devices = this._state.devices_list || [];
        return [...devices].sort((a: any, b: any) => {
            const aOnline = this._state.devices[a.id]?.connected === 1;
            const bOnline = this._state.devices[b.id]?.connected === 1;

            if (aOnline && !bOnline) return -1;
            if (!aOnline && bOnline) return 1;

            if (a.name && b.name) {
                return a.name.localeCompare(b.name);
            }
            return 0;
        });
    }

    get onlineDevices() {
        return this._state.devices_list.filter((dev: any) => this._state.devices[dev.id]?.connected === 1);
    }

    get offlineDevices() {
        return this._state.devices_list.filter((dev: any) => this._state.devices[dev.id]?.connected !== 1);
    }


    async start_connction() {
        this.connStartTime = Date.now();
        this.initMqtt();
        if (this.socket) {
            this.socket.removeAllListeners('message');
            this.socket.on('message', (topic: string, payload: any) => {
                try {
                    const topicParts = topic.split('/');
                    if (topicParts.length < 3) return;

                    const topicUuid = topicParts[1];
                    const topicName = topicParts[2];
                    if (topicName !== 'data') return;

                    const device = this._state.devices_list.find((d: any) => String(topicUuid) === String(`AI-${d.uuid}`));
                    if (!device) return;
                    const id = device.id;

                    const data = JSON.parse(payload.toString());
                    if (this._state.devices[id]) {
                        if (this.connectedList[id]) clearTimeout(this.connectedList[id]);
                        this.connectedList[id] = setTimeout(() => {
                            if (this._state.devices[id]) {
                                this._state.devices[id].connected = 0;
                                this._state.triggerUpdate();
                            }
                        }, 1000 * 60 * 15);

                        const Time = data.TS;
                        const inner = data.data?.['1'] || {};
                        const DeviceName = inner.name || '';
                        const Flow = ((inner['FR-1'] ?? 0) + (inner['FR-2'] ?? 0)) / 1000;
                        const Total = ((inner['T-1'] ?? 0) + (inner['T-2'] ?? 0));

                        setTimeout(() => {
                            if (this._state.devices[id]) {
                                this._state.devices[id].connected = 1;
                                this._state.devices[id].device = DeviceName;
                                this._state.devices[id].flow = Flow;
                                this._state.devices[id].total = Total;
                                this._state.devices[id].time = Time;
                                this._state.triggerUpdate();
                            }
                        }, 0);
                    }
                } catch (e) {
                    console.error('Error Parsing MQTT Message for topic', topic, e);
                }
            });
        }
        Object.keys(this._state.devices || {}).forEach((key) => {
            this.remove_conn(this._state.devices[key]);
        });

        this._rest.getDevices().subscribe(
            (data: any) => {
                this._state.devices_list = [];
                if (data && data.data && data.data.length) {
                    const list = data.data;
                    Object.keys(list).forEach((key) => {
                        this._state.devices_list.push(list[key]);
                        this.add_conn(list[key]);
                    });
                }
                this._state.triggerUpdate();
            },
            (err: any) => {
                if (err && err.status === 401) {
                    localStorage.removeItem('id');
                    localStorage.removeItem('token');
                    this._state.token = null;
                    this._state.devices_list = [];
                    this._state.devices = {} as any;
                    this._router.navigate(['/login']);
                } else {
                    console.error('Failed to get devices', err);
                    this.presentToast('Failed to load devices', 2000);
                }
            }
        );
    }

    add_conn(device: any) {
        if (!device) return;
        const id = device.id;
        const uuid = device.uuid;

        // Initialize device state with REST data first
        this._state.devices[id] = {
            ...device,
            connected: device.connected ?? 0,
            flow: device.flow ?? 0,
            total: device.total ?? 0,
            time: device.time || device.updatedAt || ''
        };

        if (!this.socket) return;
        const topic = `flowmeter/AI-${uuid}/data`;
        this.socket.subscribe(topic, (err: any) => {
            if (err) {
                //  console.error('Subscribe data error:', err);
            } else {
                //  console.log(`Subscribe to topic: ${topic}`);
            }
        });

        // Message handling moved to global listener in start_connction
    }

    disconnect() {
        if (this.socket) {
            this.socket.end(true);
            this.socket = null;
            console.log('MQTT disconnected');
        }
    }

    remove_conn(device: any) {

    }


    private loading: any = null;

    private async presentToast(message: string, duration = 1500) {
        console.log('Toast:', message);
    }
    private async presentLoading(duration = 2000) {
        console.log('Loading...');
    }


    async show(message: string = 'Please wait...') {
        console.log('Loading show:', message);
    }

    async dismiss() {
        console.log('Loading dismiss');
    }

    /*
    maintopic = "flowmeter/AI-${uuid}/data"
  
      set_factory(id: any) {
      const uuid = this._state.devices[id].uuid;
      const cmd = `SET FACTORY CONFIG#1,5,1,airtelgprs.com`
      if (this.socket)
        this.socket.publish(
          `AI-${uuid}/cmd`,
          `SET FACTORY CONFIG#1,5,1,airtelgprs.com`
        );
    }
  
    set_timeauto(id: any) {
      const uuid = this._state.devices[id].uuid;
      if (this.socket)
        this.socket.publish(
          `AI-${uuid}/cmd`,
          `SET TIME AUTO`
        );
    }
  
      set_timeformat(id: any) {
      const uuid = this._state.devices[id].uuid;
      if (this.socket)
        this.socket.publish(
          `AI-${uuid}/cmd`,
          `SET TIME*YY/DD/MM*HH:MM:SS*`
        );
    }
  
      set_deviceconfig(id: any) {
      const uuid = this._state.devices[id].uuid;
      if (this.socket)
        this.socket.publish(
          `AI-${uuid}/cmd`,
          `SET DEVICE CONFIG#VSAN,1,30`
        );
    }
  
    set_portconfig(id: any) {
      const uuid = this._state.devices[id].uuid;
      const cmd = `SET FACTORY CONFIG#1,5,1,airtelgprs.com`
      if (this.socket)
        this.socket.publish(
          `AI-${uuid}/cmd`,
          `SET PORT CONFIG#2400,E,1,500,15`
          
        );
    }
  
    set_mbOne(id: any) {
      const uuid = this._state.devices[id].uuid;
      if (this.socket)
        this.socket.publish(
          `AI-${uuid}/cmd`,
          `SET MB CONFIG#0,FLOW,1,3,0,6,0,1,1,VSAN_FLOW`
        );
    }
  
    set_mbTwo(id: any) {
      const uuid = this._state.devices[id].uuid;
      if (this.socket)
        this.socket.publish(
          `AI-${uuid}/cmd`,
          `SET MB CONFIG#1,T1,1,3,5,6,0,1,1,VSAN_FLOW`
        );
    }
  
    set_mbThree(id: any) {
      const uuid = this._state.devices[id].uuid;
      if (this.socket)
        this.socket.publish(
          `AI-${uuid}/cmd`,
          `SET MB CONFIG#2,T2,1,3,1,6,0,1,1,VSAN_FLOW`
        );
    }
  
      set_RsetBuffer(id: any) {
      const uuid = this._state.devices[id].uuid;
      const cmd = `SET FACTORY CONFIG#1,5,1,airtelgprs.com`
      if (this.socket)
        this.socket.publish(
          `AI-${uuid}/cmd`,
          `RESET BUFFER`
        );
    }
  
  
    set_Reboot(id: any) {
      const uuid = this._state.devices[id].uuid;
      const cmd = `SET FACTORY CONFIG#1,5,1,airtelgprs.com`
      if (this.socket)
        this.socket.publish(
          `AI-${uuid}/cmd`,
          `REBOOT`
        );
    }
  
  */


}