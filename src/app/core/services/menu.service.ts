import { Injectable } from '@angular/core';

export interface MenuItem {
  label: string;
  icon?: string;
  link?: string;
  open?: boolean;
  isActive?: boolean;
  rolePath?: string;
  children?: MenuItem[];
}

@Injectable({ providedIn: 'root' })
export class MenuService {
  // ✅ later replace with API response
  private fullMenu: MenuItem[] = [
    { label: 'Dashboard', icon: 'bi bi-grid-1x2-fill', link: '/dashboard', rolePath: '/dashboard' },
    { label: 'Routing Configuration', icon: 'bi bi-signpost-split-fill', link: '/routing-configuration', rolePath: '/routing-configuration' },
    { label: 'Cache Management', icon: 'bi bi-hdd-stack-fill', link: '/cache-management', rolePath: '/cache-management' },
    { label: 'Subscriber Management', icon: 'bi bi-people-fill', link: '/subscriber-management', rolePath: '/subscriber-management' },
    { label: 'HLR Configuration', icon: 'bi bi-globe2', link: '/hlr-configuration', rolePath: '/hlr-configuration' },
    { label: 'Policy Rules', icon: 'bi bi-file-earmark-text-fill', link: '/policy-rules', rolePath: '/policy-rules' },
    { label: 'Alarm Configuration', icon: 'bi bi-bell-fill', link: '/alarm-configuration', rolePath: '/alarm-configuration' },
    { label: 'System Logs', icon: 'bi bi-journal-text', link: '/system-logs', rolePath: '/system-logs' },
    { label: 'Backup & Restore', icon: 'bi bi-disc-fill', link: '/backup-restore', rolePath: '/backup-restore' },
    {
      label: 'Access Management',
      icon: 'bi bi-person-fill',
      children: [
        { label: 'Role', icon: 'bi bi-shield-lock-fill', link: '/accessmanagement/role', rolePath: '/accessmanagement/role' },
        { label: 'User', icon: 'bi bi-people-fill', link: '/accessmanagement/user', rolePath: '/accessmanagement/user' },
      ],
    },
  ];

  getMenu(): MenuItem[] {
    const rolesString = localStorage.getItem('PERMISSIONS');
    const roles: string[] = rolesString ? JSON.parse(rolesString) : [];

    // ✅ If no permissions -> show all
    if (!roles.length) return [...this.fullMenu];

    return this.filterByRoles(this.fullMenu, roles);
  }

  private filterByRoles(items: MenuItem[], roles: string[]): MenuItem[] {
    return items
      .map((item) => {
        const copy: MenuItem = { ...item };
        if (copy.children?.length) {
          copy.children = this.filterByRoles(copy.children, roles);
        }

        const hasRole = !!copy.rolePath && roles.includes(copy.rolePath);
        const hasVisibleChildren = !!copy.children && copy.children.length > 0;

        if (hasRole || hasVisibleChildren) return copy;
        return null;
      })
      .filter((x): x is MenuItem => x !== null);
  }
}
