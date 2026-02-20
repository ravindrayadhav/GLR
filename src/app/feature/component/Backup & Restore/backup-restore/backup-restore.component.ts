import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import * as XLSX from 'xlsx';

import { DeleteBackupComponent } from '../delete-backup/delete-backup.component';
import { RestoreBackupComponent } from '../restore-backup/restore-backup.component';

import { BackupRealtimeService, BackupRow } from '../../../../core/services/backup-realtime.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

type BackupComponentKey =
  | 'configFiles'
  | 'subscriberDb'
  | 'routingRules'
  | 'cacheSnapshot'
  | 'systemLogs';

type BackupComponentOption = {
  key: BackupComponentKey;
  label: string;
};

@Component({
  standalone: true,
  selector: 'app-backup-restore',
  imports: [CommonModule, FormsModule,NgxSpinnerModule],
  templateUrl: './backup-restore.component.html',
  styleUrl: './backup-restore.component.scss',
})
export class BackupRestoreComponent implements OnInit, OnDestroy {
  title = 'Backup & Restore';
  subtitle = 'Overview of GLR system configuration and status';

  private sub = new Subscription();

  constructor(
    private spinner: NgxSpinnerService,
    private dialog: MatDialog,
    private realtime: BackupRealtimeService
  ) {}

  componentOptions: BackupComponentOption[] = [
    { key: 'configFiles', label: 'Configuration Files' },
    { key: 'subscriberDb', label: 'Subscriber Database' },
    { key: 'routingRules', label: 'Routing Rules' },
    { key: 'cacheSnapshot', label: 'Cache Snapshot' },
    { key: 'systemLogs', label: 'System Logs' },
  ];

  form = {
    description: '',
    include: {
      configFiles: false,
      subscriberDb: false,
      routingRules: false,
      cacheSnapshot: false,
      systemLogs: false,
    } as Record<BackupComponentKey, boolean>,
  };

  message: { type: 'success' | 'danger' | 'info'; text: string } | null = null;
  busy = false;

  // ✅ real-time table source
  availableBackups: BackupRow[] = [];

  // ✅ pagination (your exact style)
  tableData: BackupRow[] = [];
  pagedData: BackupRow[] = [];
  itemsPerPage = 5;
  currentPage = 1;

  ngOnInit(): void {
    this.spinner.show();
    // ✅ real-time 3rd-party polling
    this.realtime.startPolling(5000);

    // ✅ subscribe updates -> refresh table + pagination
    this.sub.add(
      this.realtime.backups$.subscribe((rows) => {
        this.availableBackups = rows;
        this.tableData = [...rows];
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

  // ------------------ Create/Schedule ------------------
  createBackupNow(): void {
    this.message = null;

    if (!this.form.description.trim()) {
      this.message = { type: 'danger', text: 'Please enter a backup description.' };
      return;
    }

    const selected = this.selectedComponents();
    if (selected.length === 0) {
      this.message = { type: 'danger', text: 'Please select at least one component.' };
      return;
    }

    this.busy = true;

    // ✅ POC: instant UI update (real-time) without waiting
    const created: BackupRow = {
      id: String(Date.now()),
      timestamp: this.nowTimestamp(),
      description: this.form.description.trim(),
      size: `${(1.5 + Math.random() * 1.5).toFixed(1)} GB`,
      components: selected.join(', '),
    };

    // show instantly
    this.realtime.upsert(created);

    setTimeout(() => {
      this.busy = false;
      this.message = { type: 'success', text: 'Backup started (POC + realtime).' };

      // optional reset
      this.form.description = '';
      for (const k of Object.keys(this.form.include) as BackupComponentKey[]) {
        this.form.include[k] = false;
      }

      // show newest on top page
      this.currentPage = 1;
      this.updatePagedData();
    }, 500);
  }

  scheduleBackup(): void {
    this.message = null;

    const selected = this.selectedComponents();
    if (!this.form.description.trim() || selected.length === 0) {
      this.message = { type: 'danger', text: 'Enter description and select components before scheduling.' };
      return;
    }

    this.message = { type: 'info', text: 'Backup schedule opened (POC).' };
  }

  private selectedComponents(): string[] {
    return this.componentOptions
      .filter((o) => this.form.include[o.key])
      .map((o) => o.label);
  }

  // ------------------ Actions ------------------

  // ✅ Option A: download ONLY selected row as XLSX
  downloadBackup(i: number): void {
    const row = this.pagedData[i];
    if (!row) return;

    const rows = [{
      Timestamp: row.timestamp,
      Description: row.description,
      Size: row.size,
      Components: row.components,
    }];

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Backup');

    const safeTs = row.timestamp.replace(/[:\s]/g, '-');
    XLSX.writeFile(workbook, `backup-${safeTs}.xlsx`);
  }

  // ✅ Option B: download whole table (if you want this instead, call from a separate button)
  downloadAllBackups(): void {
    const rows = this.tableData.map((b) => ({
      Timestamp: b.timestamp,
      Description: b.description,
      Size: b.size,
      Components: b.components,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Available Backups');

    const fileName = `available-backups-${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  }

  restoreBackup(i: number): void {
    const current = this.pagedData[i];
    if (!current) return;

    const dialogRef = this.dialog.open(RestoreBackupComponent, {
      width: '100%',
      maxWidth: '520px',
      disableClose: true,
      autoFocus: false,
      data: { title: 'Restore Backup', backup: { ...current } },
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;

      // ✅ POC: mark as recently used by updating description / timestamp etc (optional)
      this.message = { type: 'info', text: `Restore started for ${current.timestamp} (POC).` };
      console.log('Restore confirmed:', current);
    });
  }

  deleteBackup(i: number): void {
    const current = this.pagedData[i];
    if (!current) return;

    const dialogRef = this.dialog.open(DeleteBackupComponent, {
      width: '100%',
      maxWidth: '520px',
      disableClose: true,
      autoFocus: false,
      data: { title: 'Delete Backup', backup: { ...current } },
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;

      // ✅ instant remove (real-time)
      this.realtime.remove(current.id);

      // keep pagination safe after delete
      this.updatePagedData();
    });
  }

  // ------------------ Pagination (your exact logic) ------------------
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

  // ------------------ small helper ------------------
  private nowTimestamp(): string {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }
}
