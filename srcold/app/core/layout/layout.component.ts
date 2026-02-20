import { Component } from '@angular/core';
import { SideBarComponent } from '../../shared/navigationbars/side-bar/side-bar.component';
import { TopBarComponent } from '../../shared/navigationbars/top-bar/top-bar.component';
import { HostListener } from '@angular/core';
import { RouterOutlet } from '@angular/router';
@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [SideBarComponent, TopBarComponent, RouterOutlet],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss'
})
export class LayoutComponent {
  isCollapsed = false;
  isMobileView = false;
  ngOnInit() {
    this.onResize();
  }
  onSidebarToggle(state: boolean) {
    this.isCollapsed = state;
  }
  @HostListener('window:resize')
  onResize() {
    this.isMobileView = window.innerWidth <= 576;
  }
}
