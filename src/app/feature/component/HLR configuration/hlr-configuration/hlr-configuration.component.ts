import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';

import { EditHlrComponent } from '../edit-hlr/edit-hlr.component';
import { DeleteHlrComponent } from '../delete-hlr/delete-hlr.component';

import { HlrRealtimeService, ConnectedHlr, LinkStatus } from '../../../../core/services/hlr-realtime.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

type ProtocolOption = { value: string; label: string };

@Component({
  standalone: true,
  selector: 'app-hlr-configuration',
  imports: [CommonModule, FormsModule,NgxSpinnerModule],
  templateUrl: './hlr-configuration.component.html',
  styleUrl: './hlr-configuration.component.scss',
})
export class HlrConfigurationComponent implements OnInit, OnDestroy {
  title = 'HLR Configuration';
  subtitle = 'Overview of GLR system configuration and status';

  private sub = new Subscription();

  protocols: ProtocolOption[] = [
    { value: 'M3UA/SCTP', label: 'M3UA/SCTP' },
    { value: 'M3UA/TCP', label: 'M3UA/TCP' },
    { value: 'SCCP', label: 'SCCP' },
  ];

  form = {
    hlrName: '',
    gtAddress: '',
    ipAddress: '',
    port: 2905,
    protocol: 'M3UA/SCTP',
    ssn: 149,
  };

  message: { type: 'success' | 'danger' | 'info'; text: string } | null = null;
  isBusy = false;

  // ✅ realtime rows
  connectedHlrs: ConnectedHlr[] = [];

  // ✅ pagination (your example)
  tableData: ConnectedHlr[] = [];
  pagedData: ConnectedHlr[] = [];
  itemsPerPage = 5;
  currentPage = 1;

  constructor(
    private dialog: MatDialog,
    private realtime: HlrRealtimeService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.spinner.show();
    // ✅ start third-party polling
    this.realtime.startPolling(5000);

    // ✅ update table whenever data arrives
    this.sub.add(
      this.realtime.hlrs$.subscribe((rows: ConnectedHlr[]) => {
        this.connectedHlrs = rows;

        // pagination source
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

  // ---------------- Pagination (your same logic) ----------------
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

  // ---------------- Helpers ----------------
  ipPort(row: ConnectedHlr): string {
    return `${row.ip}:${row.port}`;
  }

  linkBadgeClass(status: LinkStatus): string {
    return status === 'Up' ? 'badge-up' : 'badge-down';
  }

  // ---------------- Actions ----------------
  addHlr(): void {
    this.message = null;

    if (!this.form.hlrName || !this.form.gtAddress || !this.form.ipAddress) {
      this.message = { type: 'danger', text: 'Please fill HLR Name, GT Address, and IP Address.' };
      return;
    }

    this.isBusy = true;

    setTimeout(() => {
      this.isBusy = false;

      const created: ConnectedHlr = {
        id: String(Date.now()),
        name: this.form.hlrName,
        gtAddress: this.form.gtAddress,
        ip: this.form.ipAddress,
        port: Number(this.form.port || 2905),
        protocol: this.form.protocol,
        linkStatus: 'Up',
        txPerHour: Math.floor(Math.random() * 60000),
      };

      // ✅ realtime update
      this.realtime.upsert(created);

      // show newest
      this.currentPage = 1;
      this.updatePagedData();

      this.message = { type: 'success', text: 'HLR added successfully (POC / realtime).' };

      // reset
      this.form = {
        hlrName: '',
        gtAddress: '',
        ipAddress: '',
        port: 2905,
        protocol: 'M3UA/SCTP',
        ssn: 149,
      };
    }, 300);
  }

  testConnection(): void {
    this.message = null;

    if (!this.form.ipAddress || !this.form.port) {
      this.message = { type: 'danger', text: 'Please provide IP Address and Port to test connection.' };
      return;
    }

    this.isBusy = true;
    setTimeout(() => {
      this.isBusy = false;
      this.message = { type: 'info', text: 'Connection test initiated (POC).' };
    }, 400);
  }

  editHlr(i: number): void {
    const current = this.pagedData[i]; // ✅ paged row

    const dialogRef = this.dialog.open(EditHlrComponent, {
      width: '100%',
      maxWidth: '95vw',
      disableClose: true,
      autoFocus: false,
      data: {
        title: 'Edit HLR Connection',
        hlr: { ...current },
        protocols: this.protocols,
      }
    });

    dialogRef.afterClosed().subscribe((updated: ConnectedHlr | undefined) => {
      if (!updated) return;

      const merged: ConnectedHlr = { ...current, ...updated, id: current.id };
      this.realtime.upsert(merged);
    });
  }

  deleteHlr(i: number): void {
    const current = this.pagedData[i]; // ✅ paged row

    const dialogRef = this.dialog.open(DeleteHlrComponent, {
      width: '100%',
      maxWidth: '95vw',
      disableClose: true,
      autoFocus: false,
      data: {
        title: 'Delete HLR Connection',
        hlr: { ...current }
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;
      this.realtime.remove(current.id);
    });
  }
}
