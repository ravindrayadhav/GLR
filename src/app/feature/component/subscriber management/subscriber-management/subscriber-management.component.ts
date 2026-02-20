import { Component, OnDestroy, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';

import { EditRangeComponent } from '../edit-range/edit-range.component';
import { DeleteRangeComponent } from '../delete-range/delete-range.component';

import { SubscriberRealtimeService, SubscriberRange } from '../../../../core/services/subscriber-realtime.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

type HlrOption = { id: string; name: string };

@Component({
  standalone: true,
  selector: 'app-subscriber-management',
  imports: [CommonModule, FormsModule,NgxSpinnerModule],
  templateUrl: './subscriber-management.component.html',
  styleUrl: './subscriber-management.component.scss',
})
export class SubscriberManagementComponent implements OnInit, OnDestroy {
  title = 'Subscriber Management';
  subtitle = 'Overview of GLR system configuration and status';

  private sub = new Subscription();

  hlrOptions: HlrOption[] = [
    { id: 'HLR-Primary', name: 'HLR-Primary' },
    { id: 'HLR-Secondary', name: 'HLR-Secondary' },
  ];

  // ✅ original realtime list
  ranges: SubscriberRange[] = [];

  // ✅ pagination data
  tableData: SubscriberRange[] = [];
  pagedData: SubscriberRange[] = [];
  itemsPerPage = 5;
  currentPage = 1;

  // ✅ CSV file input reference
  @ViewChild('csvInput') csvInput!: ElementRef<HTMLInputElement>;

  constructor(
    private spinner: NgxSpinnerService,
    private dialog: MatDialog,
    private realtime: SubscriberRealtimeService
  ) {}

  ngOnInit(): void {
    this.spinner.show();
    this.realtime.startPolling(5000);

    this.sub.add(
      this.realtime.ranges$.subscribe((rows: SubscriberRange[]) => {
        this.ranges = rows;

        // ✅ update pagination source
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

  // ---------------- Pagination (your example logic) ----------------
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

  // ---------------- UI helpers ----------------
  formatRange(r: SubscriberRange): string {
    return `${r.rangeStart} - ${r.rangeEnd}`;
  }

  badgeClass(status: SubscriberRange['status']): string {
    return status === 'Active' ? 'badge-active' : 'badge-inactive';
  }

  // ---------------- Edit/Delete (works with pagination) ----------------
  editRange(i: number): void {
    const current = this.pagedData[i]; // ✅ because table uses pagedData

    const dialogRef = this.dialog.open(EditRangeComponent, {
      width: '100%',
      maxWidth: '95vw',
      disableClose: true,
      autoFocus: false,
      data: {
        title: 'Edit Subscriber Range',
        range: { ...current },
        hlrOptions: this.hlrOptions
      }
    });

    dialogRef.afterClosed().subscribe((updated: SubscriberRange | undefined) => {
      if (!updated) return;

      const merged: SubscriberRange = {
        ...current,
        ...updated,
        id: current.id, // keep id
      };

      this.realtime.upsert(merged);
    });
  }

  deleteRange(i: number): void {
    const current = this.pagedData[i]; // ✅ because table uses pagedData

    const dialogRef = this.dialog.open(DeleteRangeComponent, {
      width: '100%',
      maxWidth: '520px',
      disableClose: true,
      autoFocus: false,
      data: {
        title: 'Delete Range',
        range: current,
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      this.realtime.remove(current.id);
    });
  }

  // ---------------- Form + Enable Caching checkbox functionality ----------------
  form = {
    imsiPrefix: '',
    rangeStart: '',
    rangeEnd: '',
    homePlmn: '',
    hlr: 'HLR-Primary',
    enableCaching: true,
  };

  addRange(): void {
    const id = String(Date.now());

    const created: SubscriberRange = {
      id,
      imsiPrefix: this.form.imsiPrefix || '000000',
      rangeStart: this.form.rangeStart || '0000000000',
      rangeEnd: this.form.rangeEnd || '9999999999',
      homePlmn: this.form.homePlmn || '00000 (POC)',
      hlr: this.form.hlr,
      cachedSubs: Math.floor(Math.random() * 300000),
      status: 'Active',
      cachingEnabled: !!this.form.enableCaching, // ✅ checkbox applied
    };

    this.realtime.upsert(created);

    // ✅ show newest row
    this.currentPage = 1;
    this.updatePagedData();

    this.form = {
      imsiPrefix: '',
      rangeStart: '',
      rangeEnd: '',
      homePlmn: '',
      hlr: 'HLR-Primary',
      enableCaching: true,
    };
  }

  // ---------------- CSV import ----------------
  importCsv(): void {
    this.csvInput.nativeElement.value = '';
    this.csvInput.nativeElement.click();
  }

  onCsvSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => this.processCsv(String(reader.result ?? ''));
    reader.onerror = () => alert('Failed to read CSV file.');
    reader.readAsText(file);
  }

  private processCsv(csvText: string): void {
    const lines = csvText
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      alert('CSV must have header + at least 1 row.');
      return;
    }

    const headers = this.parseCsvLine(lines[0]).map(h => h.trim().toLowerCase());
    const idx = (name: string) => headers.indexOf(name.toLowerCase());

    const imsiIdx = idx('imsiprefix');
    const startIdx = idx('rangestart');
    const endIdx = idx('rangeend');
    const plmnIdx = idx('homeplmn');
    const hlrIdx = idx('hlr');

    const cacheIdx = idx('cachingenabled'); // optional
    const cachedSubsIdx = idx('cachedsubs'); // optional
    const statusIdx = idx('status'); // optional

    if (imsiIdx === -1 || startIdx === -1 || endIdx === -1 || plmnIdx === -1 || hlrIdx === -1) {
      alert(
        'CSV header must include: imsiPrefix, rangeStart, rangeEnd, homePlmn, hlr\n' +
        'Optional: cachingEnabled, cachedSubs, status'
      );
      return;
    }

    let imported = 0;
    let skipped = 0;

    for (let row = 1; row < lines.length; row++) {
      const cols = this.parseCsvLine(lines[row]);

      const imsiPrefix = (cols[imsiIdx] ?? '').trim();
      const rangeStart = (cols[startIdx] ?? '').trim();
      const rangeEnd = (cols[endIdx] ?? '').trim();
      const homePlmn = (cols[plmnIdx] ?? '').trim();
      const hlr = (cols[hlrIdx] ?? '').trim();

      if (!imsiPrefix || !rangeStart || !rangeEnd || !homePlmn || !hlr) {
        skipped++;
        continue;
      }

      const cachedSubsRaw = cachedSubsIdx !== -1 ? (cols[cachedSubsIdx] ?? '').trim() : '';
      const cachedSubs = cachedSubsRaw ? Number(cachedSubsRaw) : Math.floor(Math.random() * 300000);

      const statusRaw = statusIdx !== -1 ? (cols[statusIdx] ?? '').trim().toLowerCase() : 'active';
      const status: 'Active' | 'Inactive' = statusRaw === 'inactive' ? 'Inactive' : 'Active';

      const cacheRaw = cacheIdx !== -1 ? (cols[cacheIdx] ?? '').trim().toLowerCase() : 'true';
      const cachingEnabled = cacheRaw === 'false' || cacheRaw === '0' || cacheRaw === 'no' ? false : true;

      const newRange: SubscriberRange = {
        id: `${Date.now()}-${row}`,
        imsiPrefix,
        rangeStart,
        rangeEnd,
        homePlmn,
        hlr,
        cachedSubs: Number.isFinite(cachedSubs) ? cachedSubs : 0,
        status,
        cachingEnabled,
      };

      this.realtime.upsert(newRange);
      imported++;
    }

    this.currentPage = 1;
    this.updatePagedData();
    alert(`CSV import completed.\nImported: ${imported}\nSkipped: ${skipped}`);
  }

  private parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const ch = line[i];

      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += ch;
      }
    }

    result.push(current);
    return result;
  }
}
