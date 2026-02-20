import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { tap } from 'rxjs/operators';

export interface LoginResponse {
  status: string;
  msg: string;
  JSESSIONID: string;
  landingUrl: string;
  roles: Role[];
}

export interface Role {
  id: string;
  children?: Role[];
  url?: string;
}

/**
 * UI-friendly tree node (you can add more fields like label/title if needed)
 */
export interface RoleNode {
  id: string;
  url?: string;
  children?: RoleNode[];
}

@Injectable({
  providedIn: 'root',
})
export class LoginAuthService {
  constructor(private api: ApiService) {}

  login(username: string, password: string) {
    return this.api
      .get<LoginResponse>('URL_APP_LOGIN', {
        username,
        password,
      })
      .pipe(
        tap((res) => {
          if (res.status === 'true') {
            // Save full session
            localStorage.setItem('SESSION', JSON.stringify(res));
            localStorage.setItem('JSESSIONID', res.JSESSIONID);

            // Flatten permissions (urls)
            const permissions = this.extractAllUrls(res.roles);
            localStorage.setItem('PERMISSIONS', JSON.stringify(permissions));

            // Landing URL
            localStorage.setItem('LANDING_URL', res.landingUrl);
          }
        })
      );
  }

  logout() {
    localStorage.clear();
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('SESSION');
  }

  getPermissions(): string[] {
    return JSON.parse(localStorage.getItem('PERMISSIONS') || '[]');
  }

  getLandingUrl(): string {
    return localStorage.getItem('LANDING_URL') || '';
  }

  getSession(): LoginResponse | null {
    const raw = localStorage.getItem('SESSION');
    if (!raw) return null;

    try {
      return JSON.parse(raw) as LoginResponse;
    } catch {
      return null;
    }
  }

  /**
   * Returns the roles as a UI-friendly RoleNode tree.
   */
  getRolesTree(): RoleNode[] {
    const session = this.getSession();
    const roles = session?.roles ?? [];
    return roles.map((r) => this.toRoleNode(r));
  }

  private toRoleNode(role: Role): RoleNode {
    return {
      id: role.id,
      url: role.url?.trim(),
      children: role.children?.map((c) => this.toRoleNode(c)) ?? [],
    };
  }

  private extractAllUrls(data: Role[]): string[] {
    const paths = new Set<string>();

    const traverse = (items: Role[]) => {
      for (const item of items) {
        if (item.url) {
          paths.add(item.url.trim());
        }
        if (item.children?.length) {
          traverse(item.children);
        }
      }
    };

    traverse(data);
    return Array.from(paths);
  }
}
