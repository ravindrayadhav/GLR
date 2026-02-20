import {
  Component,
  EventEmitter,
  Output,
  HostListener,
  OnInit,
  AfterViewInit,
} from '@angular/core';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { MATERIAL_IMPORTS } from '../../material/material.imports';

interface MenuItem {
  label: string;
  icon?: string;
  open?: boolean;
  link?: string;
  isActive?: boolean;
  children?: MenuItem[];
  rolePath?: string;
}

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [CommonModule, ...MATERIAL_IMPORTS, RouterLink],
  templateUrl: './top-bar.component.html',
  styleUrl: './top-bar.component.scss',
})
export class TopBarComponent implements OnInit, AfterViewInit {
  isCollapsed = false;
  userName: any;

  isFullScreenMenuVisible = false;

  selectedMenuLabel: string | null = null;
  selectedChild: string | null = localStorage.getItem('selectedMenuLabel');

  @Output() toggle = new EventEmitter<boolean>();

  private userRoles: string[] = [];
  menuItems: MenuItem[] = [];

  // ✅ FULL MENU CONFIG
  private fullMenuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      icon: 'bi bi-grid-1x2-fill',
      link: '/dashboard',
      rolePath: '/dashboard',
    },
     {
      label: 'Subscriber Management',
      icon: 'bi bi-people-fill',
      link: '/subscriber-management',
      rolePath: '/subscriber-management',
    },
    {
      label: 'Routing Configuration',
      icon: 'bi bi-signpost-split-fill',
      link: '/routing-configuration',
      rolePath: '/routing-configuration',
    },
     {
      label: 'HLR Configuration',
      icon: 'bi bi-globe2',
      link: '/hlr-configuration',
      rolePath: '/hlr-configuration',
    },
    {
      label: 'Cache Management',
      icon: 'bi bi-hdd-stack-fill',
      link: '/cache-management',
      rolePath: '/cache-management',
    },
   
   
    {
      label: 'Policy Rules',
      icon: 'bi bi-file-earmark-text-fill',
      link: '/policy-rules',
      rolePath: '/policy-rules',
    },
    {
      label: 'Alarm Configuration',
      icon: 'bi bi-bell-fill',
      link: '/alarm-configuration',
      rolePath: '/alarm-configuration',
    },
    {
      label: 'System Logs',
      icon: 'bi bi-journal-text',
      link: '/system-logs',
      rolePath: '/system-logs',
    },
    {
      label: 'Backup & Restore',
      icon: 'bi bi-disc-fill',
      link: '/backup-restore',
      rolePath: '/backup-restore',
    },

    // ✅ Access Management (submenu)
    {
      label: 'Access Management',
      icon: 'bi bi-person-fill',
      open: false,
      children: [
        {
          label: 'Role',
         icon: 'bi bi-shield-lock-fill',
          link: '/accessmanagement/role',     // ✅ FIXED
          rolePath: '/accessmanagement/role', // ✅ FIXED
        },
        {
          label: 'User',
          icon: 'bi bi-people-fill',
          link: '/accessmanagement/user',     // ✅ FIXED
          rolePath: '/accessmanagement/user', // ✅ FIXED
        },
      ],
    },
  ];

  constructor(private router: Router) {
    const rolesString = localStorage.getItem('PERMISSIONS');
    this.userRoles = rolesString ? JSON.parse(rolesString) : [];

    // ✅ if permissions empty -> show all
    this.menuItems = this.userRoles.length
      ? this.filterMenuItemsByRoles(this.fullMenuItems)
      : [...this.fullMenuItems];

    // ✅ fallback if filtering returned empty
    if (!this.menuItems.length) this.menuItems = [...this.fullMenuItems];
  }

  ngOnInit(): void {
    this.userName = sessionStorage.getItem('user');

    // ✅ set initial label
    this.selectedMenuLabel =
      localStorage.getItem('selectedMenuLabel') ?? this.menuItems[0]?.label ?? '';
    if (this.selectedMenuLabel) {
      localStorage.setItem('selectedMenuLabel', this.selectedMenuLabel);
    }

    // ✅ update label on route change
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((e) => {
        this.selectedMenuLabel = localStorage.getItem('selectedMenuLabel');
        this.setActiveFromUrl(e.urlAfterRedirects, false);
      });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      const currentUrl = this.router.url;
      const parentLabelToReorder = this.setActiveFromUrl(currentUrl, true);

      if (parentLabelToReorder) {
        this.reorderMenu(parentLabelToReorder);
      } else if (this.menuItems.length > 0) {
        this.setFirstItemActive();
      }
    }, 0);
  }

  filterMenuItemsByRoles(items: MenuItem[]): MenuItem[] {
    return items
      .map((item) => {
        const newItem: MenuItem = { ...item };

        if (newItem.children?.length) {
          newItem.children = this.filterMenuItemsByRoles(newItem.children);
        }

        const hasRole =
          !!newItem.rolePath && this.userRoles.includes(newItem.rolePath);
        const hasVisibleChildren =
          !!newItem.children && newItem.children.length > 0;

        if (hasRole || hasVisibleChildren) return newItem;
        return null;
      })
      .filter((i): i is MenuItem => i !== null);
  }

  private setActiveFromUrl(url: string, updateStorage: boolean): string | null {
    let parentLabelForReorder: string | null = null;

    this.menuItems.forEach((parent) => {
      parent.isActive = false;
      parent.open = false;
      parent.children?.forEach((c) => ((c as any).isActive = false));

      // ✅ child match (supports query params)
      if (parent.children?.length) {
        const matchedChild = parent.children.find(
          (c) => c.link && url.startsWith(c.link)
        );

        if (matchedChild) {
          parent.isActive = true;
          parent.open = true;
          (matchedChild as any).isActive = true;

          if (updateStorage) {
            this.selectedChild = matchedChild.label;
            this.selectedMenuLabel = matchedChild.label;
            localStorage.setItem('selectedMenuLabel', matchedChild.label);
          }

          parentLabelForReorder = parent.label;
        }
      }

      // ✅ parent match (supports query params)
      if (!parentLabelForReorder && parent.link && url.startsWith(parent.link)) {
        parent.isActive = true;

        if (updateStorage) {
          this.selectedChild = parent.label;
          this.selectedMenuLabel = parent.label;
          localStorage.setItem('selectedMenuLabel', parent.label);
        }

        parentLabelForReorder = parent.label;
      }
    });

    return parentLabelForReorder;
  }

  private reorderMenu(label: string): void {
    const index = this.menuItems.findIndex((m) => m.label === label);
    if (index > -1) {
      const [item] = this.menuItems.splice(index, 1);
      this.menuItems.unshift(item);
    }
  }

  setFirstItemActive(): void {
    this.menuItems.forEach((item, index) => (item.isActive = index === 0));

    if (this.menuItems[0]) {
      this.selectedMenuLabel = this.menuItems[0].label;
      localStorage.setItem('selectedMenuLabel', this.menuItems[0].label);
    }
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
    this.toggle.emit(this.isCollapsed);
    if (this.isCollapsed) this.menuItems.forEach((item) => (item.open = false));
  }

  toggleSubmenu(item: MenuItem): void {
    if (this.isCollapsed) return;

    this.menuItems.forEach((menu) => (menu.isActive = false));
    item.isActive = true;

    if (item.children?.length) {
      this.menuItems.forEach((menu) => {
        if (menu !== item) menu.open = false;
      });
      item.open = !item.open;
    } else if (item.link) {
      // ✅ if not submenu -> navigate
      this.selectedMenuLabel = item.label;
      localStorage.setItem('selectedMenuLabel', item.label);
      this.router.navigate([item.link]);
      this.closeMenuSmoothly();
    }

    this.selectedMenuLabel = item.label;
    localStorage.setItem('selectedMenuLabel', item.label);
  }

  toggleFullScreenSubmenu(event: Event, item: MenuItem): void {
    event.stopPropagation();

    // ✅ direct link
    if (item.link && !item.children?.length) {
      this.selectedMenuLabel = item.label;
      localStorage.setItem('selectedMenuLabel', item.label);

      this.router.navigate([item.link]);
      this.closeMenuSmoothly();
      return;
    }

    // ✅ submenu toggle
    this.menuItems.forEach((menu) => (menu.open = false));
    item.open = !item.open;

    this.menuItems.forEach((menu) => (menu.isActive = false));
    item.isActive = true;

    this.selectedMenuLabel = item.label;
    localStorage.setItem('selectedMenuLabel', item.label);
  }

  // ✅ child click (call from HTML)
  onChildClick(child: MenuItem): void {
    if (!child.link) return;

    this.selectedMenuLabel = child.label;
    localStorage.setItem('selectedMenuLabel', child.label);

    this.router.navigate([child.link]);
    this.closeMenuSmoothly();
  }

  toggleFullScreenMenu(): void {
    this.isFullScreenMenuVisible = !this.isFullScreenMenuVisible;
  }

  closeMenuSmoothly(): void {
    const menu = document.querySelector('.fullscreen-menu');
    menu?.classList.add('hide');

    setTimeout(() => {
      this.isFullScreenMenuVisible = false;
    }, 250);
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: MouseEvent): void {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar && !sidebar.contains(event.target as HTMLElement)) {
      this.menuItems.forEach((menu) => (menu.open = false));
    }
  }

  logout(): void {
    sessionStorage.clear();
    localStorage.clear();
    this.router.navigate(['/login']).then(() => window.location.reload());
  }
}
