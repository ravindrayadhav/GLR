import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Subscription, timer } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
export type ComponentName = 'Routing' | 'Cache' | 'HLR' | 'MAP' | 'GTP Protocol' | 'System';

export type LogItem = {
  timestamp: string;
  level: LogLevel;
  component: ComponentName;
  message: string;
};

@Injectable({ providedIn: 'root' })
export class SystemLogsRealtimeService {
  private readonly _logs$ = new BehaviorSubject<LogItem[]>([]);
  readonly logs$ = this._logs$.asObservable();

  private pollSub?: Subscription;

  constructor(private http: HttpClient) {}

  /** Start polling a 3rd-party API */
  start(intervalMs = 3000): void {
    this.stop();

    this.pollSub = timer(0, intervalMs)
      .pipe(
        switchMap(() =>
          // JSONPlaceholder = POC external system
          this.http.get<any[]>('https://jsonplaceholder.typicode.com/comments')
        ),
        map((rows) =>
          rows.slice(0, 5).map((r) => this.toLog(r))
        )
      )
      .subscribe({
        next: (newLogs) => this.appendLogs(newLogs),
        error: (e) => console.error('Log polling failed', e),
      });
  }

  stop(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = undefined;
  }

  /** Convert 3rd-party data → log format */
  private toLog(r: any): LogItem {
    const levels: LogLevel[] = ['INFO', 'WARN', 'ERROR', 'DEBUG'];
    const components: ComponentName[] = ['Routing', 'Cache', 'HLR', 'MAP', 'GTP Protocol', 'System'];

    return {
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      level: levels[r.id % levels.length],
      component: components[r.id % components.length],
      message: r.body.slice(0, 80),
    };
  }

  /** Append logs like a real stream */
  private appendLogs(newLogs: LogItem[]): void {
    const existing = this._logs$.value;

    // keep last 300 lines max (like real log buffer)
    const merged = [...newLogs, ...existing].slice(0, 300);

    this._logs$.next(merged);
  }
}
