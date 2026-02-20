import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Subscription, timer } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

export type LinkStatus = 'Up' | 'Down';

export type ConnectedHlr = {
  id: string;              // ✅ add id for upsert/remove
  name: string;
  gtAddress: string;
  ip: string;
  port: number;
  protocol: string;
  linkStatus: LinkStatus;
  txPerHour: number;
};

@Injectable({ providedIn: 'root' })
export class HlrRealtimeService {
  private readonly _hlrs$ = new BehaviorSubject<ConnectedHlr[]>([]);
  readonly hlrs$ = this._hlrs$.asObservable();

  private pollSub?: Subscription;

  // ✅ local overlay so user add/edit doesn’t get overwritten by polling
  private localMap = new Map<string, ConnectedHlr>();

  constructor(private http: HttpClient) {}

  startPolling(intervalMs = 5000): void {
    this.stopPolling();

    this.pollSub = timer(0, intervalMs)
      .pipe(
        switchMap(() => this.http.get<any[]>('https://jsonplaceholder.typicode.com/users')),
        map((users) =>
          users.map((u) => {
            const ip = `192.168.1.${10 + (u.id % 50)}`;
            return {
              id: String(u.id),
              name: u.company?.name ? `HLR-${u.company.name.split(' ')[0]}` : `HLR-${u.id}`,
              gtAddress: `+49${1000000000 + u.id}`,
              ip,
              port: 2905,
              protocol: u.id % 2 === 0 ? 'M3UA/SCTP' : 'SCCP',
              linkStatus: u.id % 3 === 0 ? 'Down' : 'Up',
              txPerHour: Math.floor(Math.random() * 60000),
            } as ConnectedHlr;
          })
        )
      )
      .subscribe({
        next: (remote) => this.setFromRemote(remote),
        error: (e) => console.error('HLR polling failed', e),
      });
  }

  stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = undefined;
  }

  private setFromRemote(remote: ConnectedHlr[]): void {
    const merged = remote.map((r) => this.localMap.get(r.id) ?? r);

    // local-only items (POC user-created)
    for (const local of this.localMap.values()) {
      if (!merged.some((x) => x.id === local.id)) merged.unshift(local);
    }

    this._hlrs$.next(merged);
  }

  setHlrs(list: ConnectedHlr[]): void {
    this._hlrs$.next(list);
  }

  upsert(hlr: ConnectedHlr): void {
    this.localMap.set(hlr.id, hlr);

    const cur = this._hlrs$.value;
    const idx = cur.findIndex((x) => x.id === hlr.id);

    if (idx === -1) this._hlrs$.next([hlr, ...cur]);
    else this._hlrs$.next(cur.map((x) => (x.id === hlr.id ? hlr : x)));
  }

  remove(id: string): void {
    this.localMap.delete(id);
    this._hlrs$.next(this._hlrs$.value.filter((x) => x.id !== id));
  }
}
