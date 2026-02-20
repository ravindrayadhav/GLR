import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject,
  Subject,
  interval,
  switchMap,
  map,
  catchError,
  of,
  shareReplay,
  takeUntil,
} from 'rxjs';

export type CacheRow = {
  key: string;
  imsi: string;
  hlr: string;
  ttl: string; // "300s"
  status: 'Valid' | 'Expired';
};

export type CacheKpis = {
  hitRatio: string;     // "89.3%"
  entries: string;      // "342,891"
  evictions24h: string; // "1,204"
  latencyAvg: string;   // "12ms"
};

@Injectable({ providedIn: 'root' })
export class RealtimeCacheService implements OnDestroy {
  private destroy$ = new Subject<void>();

  private rowsSubject = new BehaviorSubject<CacheRow[]>([]);
  rows$ = this.rowsSubject.asObservable();

  // ✅ 3rd-party KPI stream (CoinGecko, no API key)
  kpis$ = interval(4000).pipe(
    switchMap(() =>
      this.http
        .get<any>(
          'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd'
        )
        .pipe(
          map((res) => {
            const btc = Number(res?.bitcoin?.usd ?? 0);
            const eth = Number(res?.ethereum?.usd ?? 0);

            // Map real numbers into "cache KPIs" for POC
            const hitRatio = (70 + (btc % 30)).toFixed(1) + '%';
            const entries = Math.floor(200000 + (eth % 200000)).toLocaleString();
            const evictions24h = Math.floor(500 + (btc % 2000)).toLocaleString();
            const latencyAvg = Math.floor(8 + (eth % 40)) + 'ms';

            const out: CacheKpis = { hitRatio, entries, evictions24h, latencyAvg };
            return out;
          }),
          catchError(() =>
            of({
              hitRatio: '0%',
              entries: '0',
              evictions24h: '0',
              latencyAvg: '0ms',
            } as CacheKpis)
          )
        )
    ),
    shareReplay(1),
    takeUntil(this.destroy$)
  );

  private ws?: WebSocket;

  constructor(private http: HttpClient) {
    this.seedRows(120);

    // TTL tick every second
    interval(1000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.tickTtl());

    // Real-time “activity” via 3rd-party WebSocket
    this.connectBinanceWs();
  }

  clearCache(): void {
    this.rowsSubject.next([]);
  }

  warmCache(count = 120): void {
    this.seedRows(count);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    try {
      this.ws?.close();
    } catch {}
  }

  // ---------------- Internals ----------------

  private seedRows(n: number): void {
    const rows: CacheRow[] = Array.from({ length: n }, (_, i) => {
      const id = String(i).padStart(6, '0');
      return {
        key: `imsi:2620230000${id}`,
        imsi: `2620231000${id}`,
        hlr: i % 2 === 0 ? 'HLR-Primary' : 'HLR-Secondary',
        ttl: `${280 + (i % 25)}s`,
        status: i % 10 === 0 ? 'Expired' : 'Valid',
      };
    });
    this.rowsSubject.next(rows);
  }

  // ✅ FIXED: status stays union 'Valid' | 'Expired'
  private tickTtl(): void {
    const rows = this.rowsSubject.value;

    const updated: CacheRow[] = rows.map((r) => {
      const n = parseInt(String(r.ttl).replace('s', ''), 10);
      const ttlNum = isNaN(n) ? 0 : Math.max(0, n - 1);

      const status: CacheRow['status'] = ttlNum === 0 ? 'Expired' : r.status;

      return {
        ...r,
        ttl: `${ttlNum}s`,
        status,
      };
    });

    this.rowsSubject.next(updated);
  }

  // ✅ 3rd-party WebSocket: Binance stream
  private connectBinanceWs(): void {
    this.ws = new WebSocket('wss://stream.binance.com:9443/ws/!ticker@arr');

    this.ws.onmessage = () => {
      const rows = this.rowsSubject.value;
      if (!rows.length) return;

      // Touch a few rows so it feels live
      const updated: CacheRow[] = rows.map((r, idx) => {
        if (idx % 25 !== 0) return r;

        return {
          ...r,
          ttl: `${120 + Math.floor(Math.random() * 200)}s`,
          status: 'Valid',
        };
      });

      this.rowsSubject.next(updated);
    };

    this.ws.onerror = () => {
      // If ws fails, app still works (TTL tick + KPIs)
    };
  }
}
