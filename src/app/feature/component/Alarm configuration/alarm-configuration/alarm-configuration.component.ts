import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';

import { EditAlarmComponent } from '../edit-alarm/edit-alarm.component';
import { AlarmRealtimeService, AlarmThreshold, Severity } from '../../../../core/services/alarm-realtime.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

@Component({
  standalone: true,
  selector: 'app-alarm-configuration',
  imports: [CommonModule, FormsModule,NgxSpinnerModule],
  templateUrl: './alarm-configuration.component.html',
  styleUrl: './alarm-configuration.component.scss',
})
export class AlarmConfigurationComponent implements OnInit, OnDestroy {
  title = 'Alarm Configuration';
  subtitle = 'Overview of GLR system configuration and status';

  private sub = new Subscription();

  constructor(private dialog: MatDialog, private realtime: AlarmRealtimeService,private spinner: NgxSpinnerService) {}

  // Notification form
  form = {
    emailRecipients: 'admin@telcovas.com, ops@telcovas.com',
    smsRecipients: '+1234567890, +9876543210',
    snmpServer: '10.20.30.40:162',
    webhookUrl: 'https://monitoring.telcovas.com/webhook',
  };

  message: { type: 'success' | 'danger' | 'info'; text: string } | null = null;

  // ✅ realtime alarms
  alarms: AlarmThreshold[] = [];

  // ✅ pagination (your style)
  tableData: AlarmThreshold[] = [];
  pagedData: AlarmThreshold[] = [];
  itemsPerPage = 5;
  currentPage = 1;

  ngOnInit(): void {
    this.spinner.show();
    // ✅ start polling third-party API
    this.realtime.startPolling(5000);

    // ✅ update table whenever data arrives
    this.sub.add(
      this.realtime.alarms$.subscribe((rows) => {
        this.alarms = rows;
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

  // ---------- UI helpers ----------
  severityClass(sev: Severity): string {
    return sev === 'Critical' ? 'sev-critical' : 'sev-major';
  }

  // ---------- Toggle (REAL-TIME) ----------
  onToggle(i: number): void {
    const row = this.pagedData[i];
    if (!row) return;

    const updated: AlarmThreshold = {
      ...row,
      enabled: !!row.enabled,
      updatedAt: new Date().toISOString(),
    };

    // ✅ instant UI update
    this.realtime.upsert(updated);
  }

  // ---------- Edit (REAL-TIME) ----------
  editAlarm(i: number): void {
    const current = this.pagedData[i];
    if (!current) return;

    const dialogRef = this.dialog.open(EditAlarmComponent, {
      width: '100%',
      maxWidth: '95vw',
      disableClose: true,
      autoFocus: false,
      data: {
        title: 'Edit Alarm Threshold',
        alarm: { ...current }, // clone
      },
    });

    dialogRef.afterClosed().subscribe((updated: Omit<AlarmThreshold, 'id'> | AlarmThreshold | undefined) => {
      if (!updated) return;

      const merged: AlarmThreshold = {
        ...current,
        ...updated,
        id: current.id, // keep id stable
        updatedAt: new Date().toISOString(),
      };

      // ✅ instant UI update
      this.realtime.upsert(merged);
    });
  }

  // ---------- Notification Settings (3rd-party API) ----------
  save(): void {
    this.message = null;

    this.realtime.saveSettings(this.form).subscribe({
      next: () => (this.message = { type: 'success', text: 'Notification settings saved (POC / 3rd-party API).' }),
      error: () => (this.message = { type: 'danger', text: 'Save failed (POC).' }),
    });
  }

  test(): void {
    this.message = null;

    this.realtime.testSettings(this.form).subscribe({
      next: () => (this.message = { type: 'info', text: 'Test notifications sent (POC / 3rd-party API).' }),
      error: () => (this.message = { type: 'danger', text: 'Test failed (POC).' }),
    });
  }

  // ---------- Pagination (your exact logic) ----------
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
}
