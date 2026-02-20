import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Subscription, timer } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

export type Severity = 'Major' | 'Critical';

export type AlarmThreshold = {
  id: string;
  alarmType: string;
  severity: Severity;
  threshold: string;
  duration: string;
  enabled: boolean;
  updatedAt?: string;
};

export type NotificationSettings = {
  emailRecipients: string;
  smsRecipients: string;
  snmpServer: string;
  webhookUrl: string;
};

@Injectable({ providedIn: 'root' })
export class AlarmRealtimeService {
  private readonly _alarms$ = new BehaviorSubject<AlarmThreshold[]>([]);
  readonly alarms$ = this._alarms$.asObservable();

  private pollSub?: Subscription;

  // ✅ overlay to keep local changes (toggle/edit) stable during polling
  private localMap = new Map<string, AlarmThreshold>();

  constructor(private http: HttpClient) {}

  startPolling(intervalMs = 5000): void {
    this.stopPolling();

    this.pollSub = timer(0, intervalMs)
      .pipe(
        switchMap(() => this.http.get<any[]>('https://jsonplaceholder.typicode.com/todos')),
        map((todos) =>
          todos.slice(0, 25).map((t) => {
            const id = String(t.id);

            const remote: AlarmThreshold = {
              id,
              alarmType: `Alarm-${t.id}: ${String(t.title).slice(0, 24)}`,
              severity: t.id % 5 === 0 ? 'Critical' : 'Major',
              threshold: t.id % 5 === 0 ? 'N/A' : `${70 + (t.id % 20)}%`,
              duration: t.id % 5 === 0 ? '60 seconds' : `${5 + (t.id % 10)} minutes`,
              enabled: !!t.completed,
              updatedAt: new Date().toISOString(),
            };

            // keep local edits if exist
            return this.localMap.get(id) ?? remote;
          })
        )
      )
      .subscribe({
        next: (remote) => this.setFromRemote(remote),
        error: (e) => console.error('Alarm polling failed', e),
      });
  }

  stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = undefined;
  }

  private setFromRemote(remote: AlarmThreshold[]): void {
    const merged = remote.map((r) => this.localMap.get(r.id) ?? r);

    // include local-only rows (if any)
    for (const local of this.localMap.values()) {
      if (!merged.some((x) => x.id === local.id)) merged.unshift(local);
    }

    this._alarms$.next(merged);
  }

  upsert(alarm: AlarmThreshold): void {
    this.localMap.set(alarm.id, alarm);

    const cur = this._alarms$.value;
    const idx = cur.findIndex((x) => x.id === alarm.id);

    if (idx === -1) this._alarms$.next([alarm, ...cur]);
    else this._alarms$.next(cur.map((x) => (x.id === alarm.id ? alarm : x)));
  }

  remove(id: string): void {
    this.localMap.delete(id);
    this._alarms$.next(this._alarms$.value.filter((x) => x.id !== id));
  }

  // ---------------- POC: 3rd-party API calls for settings ----------------
  saveSettings(settings: NotificationSettings) {
    // JSONPlaceholder accepts POST but doesn't persist; good for POC demo.
    return this.http.post('https://jsonplaceholder.typicode.com/posts', settings);
  }

  testSettings(settings: NotificationSettings) {
    return this.http.post('https://jsonplaceholder.typicode.com/posts', {
      ...settings,
      type: 'test-notification',
      ts: new Date().toISOString(),
    });
  }
}
