import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Subscription, timer } from 'rxjs';
import { switchMap, map } from 'rxjs/operators';

export type SubscriberRange = {
  id: string;
  imsiPrefix: string;
  rangeStart: string;
  rangeEnd: string;
  homePlmn: string;
  hlr: string;
  cachedSubs: number;
  status: 'Active' | 'Inactive';
  cachingEnabled: boolean; // ✅ NEW
};


@Injectable({ providedIn: 'root' })
export class SubscriberRealtimeService {
  private readonly _ranges$ = new BehaviorSubject<SubscriberRange[]>([]);
  readonly ranges$ = this._ranges$.asObservable();


  private pollSub?: Subscription;

  // ✅ local overlay so add/edit doesn’t disappear when polling refreshes
  private localMap = new Map<string, SubscriberRange>();

  constructor(private http: HttpClient) {}

  startPolling(intervalMs = 5000): void {
    this.stopPolling();

    this.pollSub = timer(0, intervalMs)
      .pipe(
        switchMap(() => this.http.get<any[]>('https://jsonplaceholder.typicode.com/users')),
        map(users => {
          // map 3rd party -> SubscriberRange[]
          return users.map(u => {
            const imsiPrefix = String(200000 + u.id * 100 + (u.id % 9)).slice(0, 6);
            return {
              id: String(u.id),
              imsiPrefix,
              rangeStart: '0000000000',
              rangeEnd: '9999999999',
              homePlmn: `${u.address?.zipcode ?? '00000'} (${u.address?.city ?? 'City'})`,
              hlr: u.id % 2 === 0 ? 'HLR-Secondary' : 'HLR-Primary',
              cachedSubs: Math.floor(Math.random() * 300000),
              status: u.id % 3 === 0 ? 'Inactive' : 'Active',
            } as SubscriberRange;
          });
        })
      )
      .subscribe({
        next: (remote) => this.setRanges(remote),
        error: (e) => console.error('Subscriber polling failed', e),
      });
  }

  stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = undefined;
  }

  // remote snapshot -> merge with local overlay
  private setRanges(remote: SubscriberRange[]): void {
    const merged = remote.map(r => this.localMap.get(r.id) ?? r);

    // local-only rows (user-created in POC)
    for (const local of this.localMap.values()) {
      if (!merged.some(r => r.id === local.id)) merged.unshift(local);
    }

    this._ranges$.next(merged);
  }

  upsert(range: SubscriberRange): void {
    this.localMap.set(range.id, range);

    const current = this._ranges$.value;
    const idx = current.findIndex(r => r.id === range.id);

    if (idx === -1) this._ranges$.next([range, ...current]);
    else this._ranges$.next(current.map(r => (r.id === range.id ? range : r)));
  }

  remove(id: string): void {
    this.localMap.delete(id);
    this._ranges$.next(this._ranges$.value.filter(r => r.id !== id));
  }
}
