import { NavigationService } from './../../../core/services/navigation.service';
import {
  Component,
  EventEmitter,
  Output,
  HostListener,
  AfterViewInit,
} from '@angular/core';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';
import { CommonModule } from '@angular/common';

interface MenuItem {
  label: string;
  icon?: string; // "bi bi-..." or "assets/..svg"
  open?: boolean;
  link?: string;
  isActive?: boolean;
  children?: MenuItem[];
  rolePath?: string;
}

@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './side-bar.component.html',
  styleUrl: './side-bar.component.scss',
})
export class SideBarComponent implements AfterViewInit {
  isCollapsed = false;
  selectedChild: string | null = localStorage.getItem('selectedMenuLabel');

  @Output() toggle = new EventEmitter<boolean>();

  private userRoles: string[] = [];
  menuItems: MenuItem[] = [];

  // ✅ FULL MENU (Access Management as Parent with children Role/User)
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

    // ✅ Access Management with child menus
    {
      label: 'Access Management',
      icon: 'bi bi-person-fill',
      open: false,
      // rolePath: '/access-management', // optional parent permission
      children: [
        {
          label: 'Role',
          icon: 'bi bi-shield-lock-fill',
          link: 'accessmanagement/role',
          rolePath: 'accessmanagement/role',
        },
        {
          label: 'User',
          icon: 'bi bi-people-fill',
          link: 'accessmanagement/user',
          rolePath: 'accessmanagement/user',
        },
      ],
    },
  ];

  constructor(
    private router: Router,
    private navbarTextService: NavigationService
  ) {
    const rolesString = localStorage.getItem('PERMISSIONS');
    this.userRoles = rolesString ? JSON.parse(rolesString) : [];

    const filtered = this.userRoles.length
      ? this.filterMenuItemsByRoles(this.fullMenuItems)
      : [...this.fullMenuItems];

    // ✅ fallback if filtering results empty
    this.menuItems =
      filtered && filtered.length > 0 ? filtered : [...this.fullMenuItems];

    // Update active item on route change
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e: NavigationEnd) => {
        this.setActiveFromUrl(e.urlAfterRedirects, true);
      });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      const currentUrl = this.router.url;
      const parentLabel = this.setActiveFromUrl(currentUrl, true);

      if (!parentLabel && this.menuItems.length > 0) {
        this.setFirstItemActive();
      }
    }, 0);
  }

  // ✅ Role filtering supports children
  filterMenuItemsByRoles(items: MenuItem[]): MenuItem[] {
    return items
      .map((item) => {
        const newItem: MenuItem = { ...item };

        // filter children first
        if (newItem.children?.length) {
          newItem.children = this.filterMenuItemsByRoles(newItem.children);
        }

        const hasRole =
          !!newItem.rolePath && this.userRoles.includes(newItem.rolePath);
        const hasVisibleChildren =
          !!newItem.children && newItem.children.length > 0;

        // keep parent if it has role OR any visible child
        if (hasRole || hasVisibleChildren) return newItem;

        return null;
      })
      .filter((i): i is MenuItem => i !== null);
  }

  // Detect active from URL
  private setActiveFromUrl(
    url: string,
    updateTextAndStorage: boolean
  ): string | null {
    let foundLabel: string | null = null;

    this.menuItems.forEach((parent) => {
      parent.isActive = false;
      parent.open = false;
      parent.children?.forEach((c) => ((c as any).isActive = false));

      // match child
      if (parent.children?.length) {
        const matchedChild = parent.children.find((c) => c.link === url);
        if (matchedChild) {
          parent.isActive = true;
          parent.open = true;
          (matchedChild as any).isActive = true;

          if (updateTextAndStorage) {
            this.selectedChild = matchedChild.label;
            localStorage.setItem('selectedMenuLabel', matchedChild.label);
            this.navbarTextService.updateText(matchedChild.label);
          }
          foundLabel = parent.label;
        }
      }

      // match parent link
      if (!foundLabel && parent.link === url) {
        parent.isActive = true;

        if (updateTextAndStorage) {
          this.selectedChild = parent.label;
          localStorage.setItem('selectedMenuLabel', parent.label);
          this.navbarTextService.updateText(parent.label);
        }
        foundLabel = parent.label;
      }
    });

    return foundLabel;
  }

  private setFirstItemActive(): void {
    const first = this.menuItems[0];
    first.isActive = true;
    if (first.link) this.setActiveItem(first.label, first.link, true);
  }

  setActiveItem(label: string, link?: string, navigate: boolean = true): void {
    this.selectedChild = label;
    localStorage.setItem('selectedMenuLabel', label);
    this.navbarTextService.updateText(label);

    this.menuItems.forEach((m) => (m.isActive = m.label === label));

    if (navigate && link) {
      this.router.navigate([link]);
    }
  }

  toggleSubmenu(item: MenuItem): void {
    if (this.isCollapsed) return;

    this.menuItems.forEach((m) => (m.isActive = false));
    item.isActive = true;

    if (item.children?.length) {
      this.menuItems.forEach((m) => {
        if (m !== item) m.open = false;
      });
      item.open = !item.open;
    } else if (item.link) {
      this.setActiveItem(item.label, item.link);
      this.menuItems.forEach((m) => (m.open = false));
    }
  }

  onChildMenuClick(label: string, link: string): void {
    this.setActiveItem(label, link);
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
    this.toggle.emit(this.isCollapsed);
    if (this.isCollapsed) this.menuItems.forEach((i) => (i.open = false));
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const sidebar = document.querySelector('.sidebar');
    if (sidebar && !sidebar.contains(target)) {
      this.menuItems.forEach((m) => (m.open = false));
    }
  }
}
