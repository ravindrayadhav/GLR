import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export type DefaultRoutingConfig = {
  defaultHlr: string;
  failover: string;
  timeoutSeconds: number;
  maxRetries: number;
};

@Injectable({ providedIn: 'root' })
export class RoutingConfigApiService {
  private readonly baseUrl = 'https://jsonplaceholder.typicode.com';

  constructor(private http: HttpClient) {}

  // POC: read config from a 3rd-party resource (use /todos/1)
  getConfig(): Observable<DefaultRoutingConfig> {
    return this.http.get<any>(`${this.baseUrl}/todos/1`).pipe(
      map(todo => {
        const hlrOptions = ['HLR-Primary', 'HLR-Secondary', 'HLR-US'];
        const failovers = ['Priority Based', 'Round Robin', 'Least Connections'];

        return {
          defaultHlr: hlrOptions[(todo.id ?? 1) % hlrOptions.length],
          failover: failovers[(todo.userId ?? 1) % failovers.length],
          timeoutSeconds: 10 + ((todo.id ?? 1) % 50), // 10..59
          maxRetries: (todo.id ?? 1) % 6,             // 0..5
        };
      })
    );
  }

  // POC: save config to 3rd-party (won't really persist, but returns success)
  saveConfig(config: DefaultRoutingConfig): Observable<any> {
    return this.http.post(`${this.baseUrl}/posts`, config);
  }
}
