// dashboard.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

import { Subscription } from 'rxjs';
import { RealtimeService } from '../../../../core/services/realtime.service';
import { ClearCacheMessageComponent } from '../clear-cache-message/clear-cache-message.component';
import { CacheService } from '../../../../core/services/cache.service';
import { ClearCacheComponent } from '../clear-cache/clear-cache.component';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink,NgxSpinnerModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit, OnDestroy {
  title = 'System Dashboard';
  subtitle = 'Overview of GLR system configuration and status';

  stats = [
    { title: 'Total Subscribers', value: '' },
    { title: 'Active Nodes', value: '' },
    { title: 'Cache Entries', value: '' },
    { title: 'HLR Links', value: '' },
  ];

  activity: any[] = [];
  private sub = new Subscription();
  realtimeState: any;

  // ✅ Pagination for Recent Activity table
  itemsPerPage = 8;     // change as you like
  currentPage = 1;
  pagedActivity: any[] = [];

  constructor(
    private realtime: RealtimeService,
    private dialog: MatDialog,
    private cacheService: CacheService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.spinner.show();
    this.realtime.connect();

    this.sub.add(
      this.realtime.statsObs.subscribe(s => {
        this.stats[0].value = s.totalSubscribers.toLocaleString();
        this.stats[1].value = s.activeNodes;
        this.stats[2].value = s.cacheEntries.toLocaleString();
        this.stats[3].value = s.hlrLinks;
      })
    );

    this.sub.add(
      this.realtime.activityObs.subscribe(a => {
        this.activity = a || [];
        // ✅ refresh pagination whenever activity changes
        this.updatePagedActivity();
      })
    );

    // initial safe call
    this.updatePagedActivity();
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }

  // ✅ total pages
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.activity.length / this.itemsPerPage));
  }

  // ✅ slice data for current page
  updatePagedActivity(): void {
    // keep current page within range
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;
    if (this.currentPage < 1) this.currentPage = 1;

    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    this.pagedActivity = this.activity.slice(start, end);
  }

  // ✅ page change handler
  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagedActivity();
  }

  // ✅ page numbers window (1 ... 4 5 6 ... last)
  getVisiblePages(): number[] {
    const maxVisible = 5;
    const total = this.totalPages;

    let start = Math.max(this.currentPage - 2, 1);
    let end = Math.min(start + maxVisible - 1, total);

    if (end - start < maxVisible - 1) {
      start = Math.max(end - maxVisible + 1, 1);
    }

    const pages: number[] = [];
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  clearCache(): void {
    const dialogRef = this.dialog.open(ClearCacheComponent, {
      width: '100%',
      maxWidth: '520px',
      disableClose: true,
      autoFocus: false,
      data: {
        title: 'Clear Cache',
        message: 'This will clear GLR cache. Do you want to continue?'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;

      // 🔴 REAL API CALL (async, network)
      this.cacheService.clearCache().subscribe({
        next: () => {
          // 🔥 REAL-TIME UI UPDATE (as in your code)
          this.realtimeState?.cacheCleared?.();

          // ✅ SUCCESS MESSAGE
          this.dialog.open(ClearCacheMessageComponent, {
            width: '100%',
            maxWidth: '420px',
            autoFocus: false,
            data: { message: 'Cache cleared successfully.' }
          });
        },
        error: () => {
          this.dialog.open(ClearCacheMessageComponent, {
            width: '100%',
            maxWidth: '420px',
            autoFocus: false,
            data: { message: 'Failed to clear cache.' }
          });
        }
      });
    });
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
    this.realtime.disconnect();
  }

  statusBadgeClass(s: string): string {
    if (s === 'Success') return 'badge-success';
    if (s === 'Warning') return 'badge-warning';
    return 'badge-failed';
  }
}
