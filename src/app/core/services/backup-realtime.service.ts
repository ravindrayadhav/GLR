import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Subscription, timer } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

export type BackupRow = {
  id: string;
  timestamp: string;
  description: string;
  size: string;
  components: string;
};

@Injectable({ providedIn: 'root' })
export class BackupRealtimeService {
  private readonly _backups$ = new BehaviorSubject<BackupRow[]>([]);
  readonly backups$ = this._backups$.asObservable();

  private pollSub?: Subscription;

  // ✅ overlay map so local create/delete stays stable even during polling
  private localMap = new Map<string, BackupRow>();

  constructor(private http: HttpClient) {}

  startPolling(intervalMs = 5000): void {
    this.stopPolling();

    this.pollSub = timer(0, intervalMs)
      .pipe(
        switchMap(() =>
          // ✅ 3rd-party API (POC)
          this.http.get<any[]>('https://jsonplaceholder.typicode.com/posts')
        ),
        map((posts) =>
          posts.slice(0, 25).map((p) => {
            const id = String(p.id);

            const remote: BackupRow = {
              id,
              timestamp: this.fakeTimestampFromId(p.id),
              description: `Backup: ${String(p.title).slice(0, 28)}`,
              size: `${(1.8 + (p.id % 10) / 10).toFixed(1)} GB`,
              components: this.fakeComponentsFromId(p.id),
            };

            return this.localMap.get(id) ?? remote;
          })
        )
      )
      .subscribe({
        next: (rows) => this.setFromRemote(rows),
        error: (e) => console.error('Backup polling failed', e),
      });
  }

  stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = undefined;
  }

  private setFromRemote(remote: BackupRow[]): void {
    const merged = remote.map((r) => this.localMap.get(r.id) ?? r);

    // include local-only (created) rows that don't exist in remote
    for (const local of this.localMap.values()) {
      if (!merged.some((x) => x.id === local.id)) merged.unshift(local);
    }

    this._backups$.next(merged);
  }

  upsert(row: BackupRow): void {
    this.localMap.set(row.id, row);

    const cur = this._backups$.value;
    const idx = cur.findIndex((x) => x.id === row.id);

    if (idx === -1) this._backups$.next([row, ...cur]);
    else this._backups$.next(cur.map((x) => (x.id === row.id ? row : x)));
  }

  remove(id: string): void {
    this.localMap.delete(id);
    this._backups$.next(this._backups$.value.filter((x) => x.id !== id));
  }

  // ------------------ helpers ------------------
  private fakeComponentsFromId(id: number): string {
    const list = ['Config', 'Database', 'Routes', 'Cache', 'System Logs'];
    const a = list[id % list.length];
    const b = list[(id + 2) % list.length];
    const c = list[(id + 4) % list.length];
    return `${a}, ${b}, ${c}`;
  }

  private fakeTimestampFromId(id: number): string {
    const d = new Date();
    d.setDate(d.getDate() - (id % 14));
    d.setHours(2, 0, 0, 0);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }
}
