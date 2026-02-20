import { Injectable } from '@angular/core';
import { BehaviorSubject, Subscription, timer } from 'rxjs';
import { switchMap, distinctUntilChanged } from 'rxjs/operators';
import { RoutingApiService, RouteRule } from './routing-api.service';

@Injectable({ providedIn: 'root' })
export class RoutingRealtimeService {
  private readonly _rules$ = new BehaviorSubject<RouteRule[]>([]);
  readonly rules$ = this._rules$.asObservable();
private localRules: RouteRule[] = [];

  private pollSub?: Subscription;

  constructor(private api: RoutingApiService) {}

  // start polling every X ms
  startPolling(intervalMs = 5000): void {
    this.stopPolling();

    this.pollSub = timer(0, intervalMs)
      .pipe(
        switchMap(() => this.api.getRules()),
        // prevents UI update if data is identical
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b))
      )
      .subscribe({
        next: rules => this.setRules(rules),
        error: err => console.error('Polling failed', err),
      });
  }

  stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = undefined;
  }

  setRules(rules: RouteRule[]): void {
    this._rules$.next(rules);
  }
upsertRule(rule: RouteRule): void {
  const idx = this.localRules.findIndex(r => r.id === rule.id);
  if (idx === -1) this.localRules.unshift(rule);
  else this.localRules[idx] = rule;

  const merged = [...this.localRules, ...this._rules$.value.filter(r => !this.localRules.some(l => l.id === r.id))];
  this._rules$.next(merged);
}

  // upsertRule(rule: RouteRule): void {
  //   const current = this._rules$.value;
  //   const idx = current.findIndex(r => r.id === rule.id);

  //   if (idx === -1) {
  //     this._rules$.next([rule, ...current]);
  //     return;
  //   }

  //   this._rules$.next(current.map(r => (r.id === rule.id ? rule : r)));
  // }

  removeRule(id: string): void {
    this._rules$.next(this._rules$.value.filter(r => r.id !== id));
  }
}
