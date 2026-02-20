import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type RouteRule = {
  pattern: string;
  destination: string;
  priority: number;
  protocol: string;
  active: boolean;
};

@Injectable({ providedIn: 'root' })
export class RealtimeRoutingService {
  private ws?: WebSocket;

  private rules$ = new BehaviorSubject<RouteRule[]>([]);
  rulesObs = this.rules$.asObservable();

  private MAX_RULES = 200;

  constructor(private zone: NgZone) {}

  connect() {
    if (this.ws) return;

    this.ws = new WebSocket(
      'wss://stream.binance.com:9443/ws/!ticker@arr'
    );

    this.ws.onmessage = (msg) => {
      this.zone.run(() => {
        const tickers = JSON.parse(msg.data);
        this.processTickers(tickers);
      });
    };
  }

  disconnect() {
    this.ws?.close();
    this.ws = undefined;
  }

  private processTickers(tickers: any[]) {
    if (!Array.isArray(tickers)) return;

    const newRules: RouteRule[] = tickers.slice(0, 5).map(t => ({
      pattern: `${t.s.slice(0, 3)}*`,
      destination: `HLR-${t.s}`,
      priority: Math.floor(Math.random() * 100),
      protocol: 'MAP',
      active: Math.random() > 0.1,
    }));

    const merged = [...newRules, ...this.rules$.value]
      .slice(0, this.MAX_RULES);

    this.rules$.next(merged);
  }
}
