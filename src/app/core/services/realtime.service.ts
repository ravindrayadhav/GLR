import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface RealtimeStat {
  totalSubscribers: number;
  activeNodes: string;
  cacheEntries: number;
  hlrLinks: string;
}

export interface ActivityRow {
  timestamp: string;
  user: string;
  action: string;
  target: string;
  status: 'Success' | 'Warning' | 'Failed';
}

@Injectable({ providedIn: 'root' })
export class RealtimeService {
  private ws?: WebSocket;

  private stats$ = new BehaviorSubject<RealtimeStat>({
    totalSubscribers: 487234,
    activeNodes: '5/5',
    cacheEntries: 342891,
    hlrLinks: '4/4',
  });

  private activity$ = new BehaviorSubject<ActivityRow[]>([]);

  statsObs = this.stats$.asObservable();
  activityObs = this.activity$.asObservable();

  private MAX_ROWS = 50;

  constructor(private zone: NgZone) {}

  connect() {
    if (this.ws) return;

    this.ws = new WebSocket(
      'wss://stream.binance.com:9443/ws/!ticker@arr'
    );

    this.ws.onmessage = (msg) => {
      this.zone.run(() => {
        const data = JSON.parse(msg.data);
        this.processMessage(data);
      });
    };
  }

  disconnect() {
    this.ws?.close();
    this.ws = undefined;
  }

  private processMessage(tickers: any[]) {
    if (!Array.isArray(tickers)) return;

    // Use volume as "TPS-like" signal
    const tps = tickers.length * 100;

    this.stats$.next({
      totalSubscribers: 487000 + Math.floor(Math.random() * 500),
      activeNodes: '5/5',
      cacheEntries: 340000 + Math.floor(Math.random() * 5000),
      hlrLinks: '4/4',
    });

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const newRows: ActivityRow[] = tickers.slice(0, 5).map(t => ({
      timestamp: now,
      user: 'system@glr',
      action: 'Update Location',
      target: t.s,
      status: 'Success',
    }));

    const merged = [...newRows, ...this.activity$.value]
      .slice(0, this.MAX_ROWS);

    this.activity$.next(merged);
  }
  private cacheEntries$ = new BehaviorSubject<number>(342891);
 

  cacheEntriesObs = this.cacheEntries$.asObservable();
 

  cacheCleared() {
    // REAL-TIME UPDATE
    this.cacheEntries$.next(0);

    const now = new Date()
      .toISOString()
      .replace('T', ' ')
      .substring(0, 19);

    this.activity$.next([
      {
        timestamp: now,
        user: 'admin@telcovas',
        action: 'Cache flush',
        target: 'GLR',
        status: 'Success',
      },
      ...this.activity$.value,
    ]);
  }
}
