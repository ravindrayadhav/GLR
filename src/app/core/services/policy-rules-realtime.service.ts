import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Subscription, timer } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

export type PolicyRule = {
  id: string;
  ruleName: string;
  matchCondition: string;
  matchValue: string;
  action: string;
  priority: number;
  enabled: boolean;
  updatedAt?: string;
};

@Injectable({ providedIn: 'root' })
export class PolicyRulesRealtimeService {
  private readonly _rules$ = new BehaviorSubject<PolicyRule[]>([]);
  readonly rules$ = this._rules$.asObservable();

  private pollSub?: Subscription;

  // ✅ overlay so local create/edit/toggle doesn’t get overwritten by polling
  private localMap = new Map<string, PolicyRule>();

  constructor(private http: HttpClient) {}

  startPolling(intervalMs = 5000): void {
    this.stopPolling();

    this.pollSub = timer(0, intervalMs)
      .pipe(
        switchMap(() => this.http.get<any[]>('https://jsonplaceholder.typicode.com/posts')),
        map((posts) =>
          posts.slice(0, 30).map((p) => {
            const id = String(p.id);

            const remote: PolicyRule = {
              id,
              ruleName: `Rule-${p.id}`,
              matchCondition: p.id % 2 === 0 ? 'PLMN_ID' : 'IMSI_PREFIX',
              matchValue: p.id % 2 === 0 ? '26202*' : '262023*',
              action: p.id % 3 === 0 ? 'DENY' : 'ALLOW',
              priority: 100 - (p.id % 50),
              enabled: p.id % 4 !== 0,
              updatedAt: new Date().toISOString(),
            };

            return this.localMap.get(id) ?? remote;
          })
        )
      )
      .subscribe({
        next: (remote) => this.setFromRemote(remote),
        error: (e) => console.error('Policy rules polling failed', e),
      });
  }

  stopPolling(): void {
    this.pollSub?.unsubscribe();
    this.pollSub = undefined;
  }

  private setFromRemote(remote: PolicyRule[]): void {
    const merged = remote.map((r) => this.localMap.get(r.id) ?? r);

    // include local-only rules not present in remote
    for (const local of this.localMap.values()) {
      if (!merged.some((x) => x.id === local.id)) merged.unshift(local);
    }

    this._rules$.next(merged);
  }

  upsert(rule: PolicyRule): void {
    this.localMap.set(rule.id, rule);

    const cur = this._rules$.value;
    const idx = cur.findIndex((x) => x.id === rule.id);

    if (idx === -1) this._rules$.next([rule, ...cur]);
    else this._rules$.next(cur.map((x) => (x.id === rule.id ? rule : x)));
  }

  remove(id: string): void {
    this.localMap.delete(id);
    this._rules$.next(this._rules$.value.filter((x) => x.id !== id));
  }
}
