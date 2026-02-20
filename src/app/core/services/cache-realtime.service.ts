import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Subscription, timer } from 'rxjs';
import { switchMap, map } from 'rxjs/operators';

export type CacheStatRow = {
  metric: string;
  value: string;
  updated: string;
};

@Injectable({ providedIn: 'root' })
export class CacheRealtimeService {
  warmCache() {
    throw new Error('Method not implemented.');
  }
  setKeys(arg0: never[]) {
    throw new Error('Method not implemented.');
  }
  clearCache() {
    throw new Error('Method not implemented.');
  }
  private readonly _stats$ = new BehaviorSubject<CacheStatRow[]>([]);
  readonly stats$ = this._stats$.asObservable();

  private pollSub?: Subscription;
  keys$: any;

  constructor(private http: HttpClient) {}

  startPolling(intervalMs = 5000): void {
    this.stopPolling();

    this.pollSub = timer(0, intervalMs)
      .pipe(
        switchMap(() => this.http.get<any[]>('https://jsonplaceholder.typicode.com/posts')),
        map(posts => {
          const now = new Date().toLocaleString();
          return posts.slice(0, 25).map(p => ({
            metric: `Metric #${p.id}`,
            value: String(p.title).slice(0, 30),
            updated: now,
          })) as CacheStatRow[];
        })
      )
      .subscribe({
        next: rows => this._stats$.next(rows),
        error: err => {
          console.error('Polling failed', err);
          this._stats$.next([
            { metric: 'ERROR', value: 'Failed to load 3rd-party data', updated: new Date().toLocaleString() }
          ]);
        }
      });
  }

  stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = undefined;
  }

  setStats(rows: CacheStatRow[]): void {
    this._stats$.next(rows);
  }
}
