import { Component, EventEmitter, Output, HostListener } from '@angular/core';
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
export class TopBarComponent {
  isCollapsed = false;
  userName: any;
  isFullScreenMenuVisible = false;
  selectedMenuLabel: string | null = null;
  selectedChild: string | null = localStorage.getItem('selectedMenuLabel');

  @Output() toggle = new EventEmitter<boolean>();

  private userRoles: string[] = [];
  menuItems: MenuItem[] = [];

  // ------ MENU CONFIG ------
  private fullMenuItems: MenuItem[] = [
    {
      label: 'Summary',
      icon: 'bi bi-layout-text-window',
      link: '/summarys/summary',
      rolePath: '/summarys/summary',
    },

    {
      label: 'Subscriber Management',
      icon: 'bi bi-people',
      open: false,
      children: [
        {
          label: 'Blacklist',
          link: '/blacklist-management/blacklist',
          rolePath: '/blacklist-management/blacklist',
        },
        {
          label: 'Whitelist',
          link: '/whitelist-management/whitelist',
          rolePath: '/whitelist-management/whitelist',
        },
      ],
    },

    {
      label: 'Campaign',
      icon: 'bi bi-sliders',
      link: '/campaign-management/Campaign',
      rolePath: '/campaign-management/Campaign',
    },
    {
      label: 'Subscriber Tracer',
      icon: 'bi bi-pin-map',
      link: '/subscriber-tracer/subscriberTracer',
      rolePath: '/subscriber-tracer/subscriberTracer',
    },
    {
      label: 'Tariff Management',
      icon: 'bi bi-phone-flip',
      link: '/tariff/tariff',
      rolePath: '/tariff/tariff',
    },
    {
      label: 'Network Group Management',
      icon: 'bi bi-diagram-3',
      link: '/network/network-class-management',
      rolePath: '/network/network-class-management',
    },
    {
      label: 'Subscriber Group',
      icon: 'bi bi-pci-card-network',
      link: '/subscribergroup/subscriber-group',
      rolePath: '/subscribergroup/subscriber-group',
    },

    {
      label: 'Reports',
      icon: 'bi bi-graph-up-arrow',
      open: false,
      children: [
        {
          label: 'Message Distribution Count',
          link: '/reports/message-count',
          rolePath: '/reports/message-count',
        },
        {
          label: 'Roamer Statistics Report',
          link: '/reports/message-delivery-statistics',
          rolePath: '/reports/message-delivery-statistics',
        },
        {
          label: 'Message Status Report',
          link: '/reports/message-status',
          rolePath: '/reports/message-status',
        },
        {
          label: 'Promotional Message Report',
          link: '/reports/Promotion-Report',
          rolePath: '/reports/Promotion-Report',
        },
      ],
    },

    {
      label: 'SMS PDP',
      icon: 'bi bi-easel3-fill',
      open: false,
      children: [
        {
          label: 'History',
          link: '/smspdp/history',
          rolePath: '/smspdp/history',
        },
      ],
    },

    {
      label: 'Alarm',
      icon: 'bi bi-bell-fill',
      link: '/alarm/alarm',
      rolePath: '/alarm/alarm',
    },
    {
      label: 'Roaming Usage Threshold',
      icon: 'bi bi-airplane-engines',
      link: '/roamingUsageThreshold/roaming-usage-threshold',
      rolePath: '/roamingUsageThreshold/roaming-usage-threshold',
    },

    {
      label: 'Access Management',
      icon: 'bi bi-kanban-fill',
      open: false,
      children: [
        {
          label: 'Role',
          link: '/access/role',
          rolePath: '/access-management/role',
        },
        {
          label: 'User',
          link: '/access/user',
          rolePath: '/access-management/user',
        },
      ],
    },
  ];

  constructor(private router: Router) {
    const rolesString = localStorage.getItem('PERMISSIONS');
    this.userRoles = rolesString ? JSON.parse(rolesString) : [];

    this.menuItems = this.filterMenuItemsByRoles(this.fullMenuItems);
  }

  filterMenuItemsByRoles(items: MenuItem[]): MenuItem[] {
    return items
      .map((item) => {
        const newItem: MenuItem = { ...item };
        if (newItem.children && newItem.children.length) {
          newItem.children = this.filterMenuItemsByRoles(newItem.children);
        }
        const hasRole =
          !!newItem.rolePath && this.userRoles.includes(newItem.rolePath);
        const hasVisibleChildren =
          !!newItem.children && newItem.children.length > 0;
        if (hasRole || hasVisibleChildren) {
          return newItem;
        }
        return null;
      })
      .filter((i): i is MenuItem => i !== null);
  }
  ngOnInit() {
    this.userName = sessionStorage.getItem('user');
    this.setFirstItemActive();
    this.selectedMenuLabel =
      localStorage.getItem('selectedMenuLabel') ?? this.menuItems[0]?.label;

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.selectedMenuLabel = localStorage.getItem('selectedMenuLabel');
      });
  }

  ngAfterViewInit() {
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
  private setActiveFromUrl(
    url: string,
    updateTextAndStorage: boolean
  ): string | null {
    let parentLabelForReorder: string | null = null;
    this.menuItems.forEach((parent) => {
      parent.isActive = false;
      parent.open = false;
      parent.children?.forEach((c) => ((c as any).isActive = false));
      if (parent.children && parent.children.length) {
        const matchedChild = parent.children.find((c) => c.link === url);
        if (matchedChild) {
          parent.isActive = true;
          parent.open = true;
          (matchedChild as any).isActive = true;
          if (updateTextAndStorage) {
            this.selectedChild = matchedChild.label;
            localStorage.setItem('selectedMenuLabel', matchedChild.label);
          }
          parentLabelForReorder = parent.label;
        }
      }
      if (!parentLabelForReorder && parent.link === url) {
        parent.isActive = true;
        if (updateTextAndStorage) {
          this.selectedChild = parent.label;
          localStorage.setItem('selectedMenuLabel', parent.label);
        }
        parentLabelForReorder = parent.label;
      }
    });
    return parentLabelForReorder;
  }
  private reorderMenu(label: string) {
    const index = this.menuItems.findIndex((m) => m.label === label);
    if (index > -1) {
      const [item] = this.menuItems.splice(index, 1);
      this.menuItems.unshift(item);
    }
  }

  setFirstItemActive() {
    this.menuItems.forEach((item, index) => (item.isActive = index === 0));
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
    }

    localStorage.setItem('selectedMenuLabel', item.label);
  }

  toggleFullScreenSubmenu(event: Event, item: MenuItem) {
    event.stopPropagation();

    if (item.link && !item.children?.length) {
      this.router.navigate([item.link]);
      this.closeMenuSmoothly();
      return;
    }

    this.menuItems.forEach((menu) => (menu.open = false));
    item.open = !item.open;
    this.menuItems.forEach((menu) => (menu.isActive = false));
    item.isActive = true;
    localStorage.setItem('selectedMenuLabel', item.label);
  }

  toggleFullScreenMenu() {
    this.isFullScreenMenuVisible = !this.isFullScreenMenuVisible;
  }

  closeMenuSmoothly() {
    const menu = document.querySelector('.fullscreen-menu');
    menu?.classList.add('hide');

    setTimeout(() => {
      this.isFullScreenMenuVisible = false;
    }, 250);
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: MouseEvent) {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar && !sidebar.contains(event.target as HTMLElement)) {
      this.menuItems.forEach((menu) => (menu.open = false));
    }
  }

  logout() {
    sessionStorage.clear();
    localStorage.clear();
    this.router.navigate(['/login']).then(() => window.location.reload());
  }
}
