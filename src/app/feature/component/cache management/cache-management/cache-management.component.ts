import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

import * as XLSX from 'xlsx';
// import jsPDF from 'jspdf';
// import autoTable from 'jspdf-autotable';

import { MatDialog } from '@angular/material/dialog';
import { ClearCacheComponent } from '../clear-cache/clear-cache.component';

import { CacheService } from '../../../../core/services/cache.service';
import { RealtimeCacheService, CacheRow } from '../../../../core/services/realtime-cache.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
import { ClearCacheMessageComponent } from '../clear-cache-message/clear-cache-message.component';

type KPI = { label: string; value: string };

@Component({
  standalone: true,
  selector: 'app-cache-management',
  imports: [CommonModule, NgxSpinnerModule],
  templateUrl: './cache-management.component.html',
  styleUrl: './cache-management.component.scss',
})
export class CacheManagementComponent implements OnInit, OnDestroy {
  // exportStats() {
  //   throw new Error('Method not implemented.');
  // }

  title = 'Cache Management';
  subtitle = 'Cache size, hit ratio, and maintenance';

  kpis: KPI[] = [
    { label: 'Cache Hit Ratio', value: '0%' },
    { label: 'Entries', value: '0' },
    { label: 'Evictions (24h)', value: '0' },
    { label: 'Latency (avg)', value: '0ms' },
  ];

  tableData: CacheRow[] = [];
  pagedData: CacheRow[] = [];

  itemsPerPage = 10;
  currentPage = 1;

  dropdownColumns = [
    { name: 'key', displayName: 'Key', visible: true },
    { name: 'imsi', displayName: 'IMSI', visible: true },
    { name: 'hlr', displayName: 'HLR', visible: true },
    { name: 'ttl', displayName: 'TTL', visible: true },
    { name: 'status', displayName: 'Status', visible: true },
  ];
  visibleColumns = this.dropdownColumns.filter((c) => c.visible);

  private sub = new Subscription();

  constructor(
    private realtimeCache: RealtimeCacheService,
    private dialog: MatDialog,
    private cacheService: CacheService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    // ✅ show success message after refresh (one time)
    const flag = sessionStorage.getItem('cacheClearedSuccess');
    if (flag === 'true') {
      alert('Cache cleared successfully.');
      sessionStorage.removeItem('cacheClearedSuccess');
    }

    this.spinner.show();

    // KPI live
    this.sub.add(
      this.realtimeCache.kpis$.subscribe((k) => {
        this.kpis = [
          { label: 'Cache Hit Ratio', value: k.hitRatio },
          { label: 'Entries', value: k.entries },
          { label: 'Evictions (24h)', value: k.evictions24h },
          { label: 'Latency (avg)', value: k.latencyAvg },
        ];
      })
    );

    // Table live
    this.sub.add(
      this.realtimeCache.rows$.subscribe((rows) => {
        this.tableData = rows;

        const maxPage = this.totalPages;
        if (this.currentPage > maxPage) this.currentPage = maxPage;

        this.updatePagedData();
      })
    );

    setTimeout(() => {
      this.spinner.hide();
    }, 1000);
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  // ---------- Actions ----------
  // clearCache(): void {
  //   const dialogRef = this.dialog.open(ClearCacheComponent, {
  //     width: '100%',
  //     maxWidth: '520px',
  //     disableClose: true,
  //     autoFocus: false,
  //     data: {
  //       title: 'Clear Cache',
  //       message: 'This will clear GLR cache. Do you want to continue?',
  //     },
  //   });

  //   dialogRef.afterClosed().subscribe((confirmed: boolean) => {
  //     if (!confirmed) return;

  //     // ✅ Real API call (your backend)
  //     this.cacheService.clearCache().subscribe({
  //       next: () => {
  //         // ✅ real-time UI update
  //         this.realtimeCache.clearCache();

  //         // ✅ persist message across refresh
  //         sessionStorage.setItem('cacheClearedSuccess', 'true');

  //         // ✅ refresh page
  //         window.location.reload();
  //       },
  //       error: () => alert('Failed to clear cache.'),
  //     });
  //   });
  // }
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

    // 🔴 REAL API CALL
    this.cacheService.clearCache().subscribe({
      next: () => {
        // 🔥 REAL-TIME UI UPDATE
        this.realtimeCache?.clearCache?.();

        // ✅ SUCCESS MESSAGE DIALOG
        this.dialog.open(ClearCacheMessageComponent, {
          width: '100%',
          maxWidth: '420px',
          autoFocus: false,
          data: {
            message: 'Cache cleared successfully.'
          }
        });
      },
      error: () => {
        // ❌ ERROR MESSAGE DIALOG
        this.dialog.open(ClearCacheMessageComponent, {
          width: '100%',
          maxWidth: '420px',
          autoFocus: false,
          data: {
            message: 'Failed to clear cache.'
          }
        });
      }
    });
  });
}

  warmCache(): void {
    this.realtimeCache.warmCache(120);
    alert('Warm Cache triggered (POC).');
  }

  // ---------- Download ----------
  exportStats(): void {
    const data = this.tableData.map((r) => ({
      Key: r.key,
      IMSI: r.imsi,
      HLR: r.hlr,
      TTL: r.ttl,
      Status: r.status,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'CacheKeys');

    XLSX.writeFile(wb, `cache-keys-${this.today()}.xlsx`);
  }
// exportStats(): void {
//   // If you want “stats”, export KPI + table in one Excel file (2 sheets)

//   // Sheet 1: KPIs (Stats)
//   const stats = this.kpis.map(k => ({
//     Metric: k.label,
//     Value: k.value,
//   }));

//   const wsStats = XLSX.utils.json_to_sheet(stats);

//   // Sheet 2: Table data (Keys)
//   const keys = this.tableData.map((r) => ({
//     Key: r.key,
//     IMSI: r.imsi,
//     HLR: r.hlr,
//     TTL: r.ttl,
//     Status: r.status,
//   }));

//   const wsKeys = XLSX.utils.json_to_sheet(keys);

//   // Workbook
//   const wb = XLSX.utils.book_new();
//   XLSX.utils.book_append_sheet(wb, wsStats, 'Stats');
//   XLSX.utils.book_append_sheet(wb, wsKeys, 'CacheKeys');

//   XLSX.writeFile(wb, `cache-stats-${this.today()}.xlsx`);
// }
/// end



  downloadCsv(): void {
    const header = ['Key', 'IMSI', 'HLR', 'TTL', 'Status'];
    const rows = this.tableData.map((r) => [r.key, r.imsi, r.hlr, r.ttl, r.status]);

    const csv = [header, ...rows]
      .map((line) => line.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `cache-keys-${this.today()}.csv`;
    a.click();

    URL.revokeObjectURL(url);
  }

  // downloadPdf(): void {
  //   const doc = new jsPDF();
  //   doc.setFontSize(14);
  //   doc.text('Cache Keys', 14, 16);
  //
  //   autoTable(doc, {
  //     startY: 22,
  //     head: [['Key', 'IMSI', 'HLR', 'TTL', 'Status']],
  //     body: this.tableData.map((r) => [r.key, r.imsi, r.hlr, r.ttl, r.status]),
  //     styles: { fontSize: 9 },
  //   });
  //
  //   doc.save(`cache-keys-${this.today()}.pdf`);
  // }

  private today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  // ---------- Column toggle ----------
  updateVisibleColumns(name: string): void {
    const col = this.dropdownColumns.find((c) => c.name === name);
    if (!col) return;
    col.visible = !col.visible;
    this.visibleColumns = this.dropdownColumns.filter((c) => c.visible);
  }

  // ---------- Pagination (your logic) ----------
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.tableData.length / this.itemsPerPage));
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
}
