import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { CacheRealtimeService,CacheStatRow } from '../../../../core/services/cache-realtime.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

// import { CacheRealtimeService, CacheStatRow } from 'src/app/core/services/cache-realtime.service';

@Component({
  standalone: true,
  selector: 'app-cache-management',
  imports: [CommonModule, FormsModule,NgxSpinnerModule],
  templateUrl: './cache-management.component.html',
  styleUrl: './cache-management.component.scss',
})
export class CacheManagementComponent implements OnInit, OnDestroy {
  title = 'Cache Management';
  subtitle = 'Overview of GLR system configuration and status';

  private sub = new Subscription();

  model = {
    ttlLocationUpdate: 60,
    ttlAuthVectors: 30,
    ttlRoutingInfo: 45,
    maxCacheSize: 500000,
    evictionPolicy: 'LRU',
    persistenceEnabled: true,
  };

  evictionPolicies = [
    { value: 'LRU', label: 'LRU (Least Recently Used)' },
    { value: 'LFU', label: 'LFU (Least Frequently Used)' },
    { value: 'FIFO', label: 'FIFO (First In First Out)' },
  ];

  stats: CacheStatRow[] = [];
  tableData: CacheStatRow[] = [];
  pagedData: CacheStatRow[] = [];

  itemsPerPage = 5;
  currentPage = 1;

  isBusy = false;
  message: { type: 'success' | 'danger' | 'info'; text: string } | null = null;

  constructor(private realtime: CacheRealtimeService,private spinner: NgxSpinnerService) {}

  ngOnInit(): void {
    this.spinner.show()
    // ✅ must start polling
    this.realtime.startPolling(5000);

    this.sub.add(
      this.realtime.stats$.subscribe((rows: CacheStatRow[]) => {
        this.stats = rows;
        this.tableData = [...rows];

        // ✅ Reset to page 1 when new data arrives (prevents blank page)
        this.currentPage = 1;
        this.updatePagedData();
      })
    );
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }

  ngOnDestroy(): void {
    this.realtime.stopPolling();
    this.sub.unsubscribe();
  }

  // Pagination (your logic)
  get totalPages(): number {
    return Math.ceil(this.tableData.length / this.itemsPerPage) || 1;
  }

  updatePagedData(): void {
    if (this.currentPage < 1) this.currentPage = 1;
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;

    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    this.pagedData = this.tableData.slice(start, end);
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagedData();
  }

  getVisiblePages(): number[] {
    const maxVisible = 5;
    const total = this.totalPages;
    const pages: number[] = [];

    let start = Math.max(this.currentPage - 2, 1);
    let end = Math.min(start + maxVisible - 1, total);
    if (end - start < maxVisible - 1) start = Math.max(end - maxVisible + 1, 1);

    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  applyConfiguration(): void {
    this.isBusy = true;
    this.message = null;

    setTimeout(() => {
      this.isBusy = false;
      this.message = { type: 'success', text: 'Configuration applied successfully (POC).' };
    }, 700);
  }

  clearAllCache(): void {
    this.isBusy = true;
    this.message = null;

    setTimeout(() => {
      this.isBusy = false;
      this.message = { type: 'info', text: 'Cache clear initiated (POC).' };

      const now = new Date().toLocaleString();
      const cleared = this.tableData.map((s) =>
        s.metric === 'Metric #1'
          ? { ...s, value: '0', updated: now }
          : { ...s, updated: now }
      );

      this.realtime.setStats(cleared);
    }, 700);
  }
}
