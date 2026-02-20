import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import {
  SystemLogsRealtimeService,
  LogItem,
  LogLevel,
  ComponentName
} from '../../../../core/services/system-logs-realtime.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

@Component({
  standalone: true,
  selector: 'app-system-logs',
  imports: [CommonModule, FormsModule,NgxSpinnerModule],
  templateUrl: './system-logs.component.html',
  styleUrl: './system-logs.component.scss',
})
export class SystemLogsComponent implements OnInit, OnDestroy {
  title = 'System Logs';
  subtitle = 'Overview of GLR system configuration and status';

  private sub = new Subscription();

  constructor(private realtime: SystemLogsRealtimeService,private spinner: NgxSpinnerService) {}

  levels = [
    { value: 'ALL', label: 'All Levels' },
    { value: 'INFO', label: 'Info' },
    { value: 'WARN', label: 'Warning' },
    { value: 'ERROR', label: 'Error' },
    { value: 'DEBUG', label: 'Debug' },
  ];

  components = [
    { value: 'ALL', label: 'All' },
    { value: 'GTP Protocol', label: 'GTP Protocol' },
    { value: 'Routing', label: 'Routing' },
    { value: 'Cache', label: 'Cache' },
    { value: 'HLR', label: 'HLR' },
    { value: 'MAP', label: 'MAP' },
    { value: 'System', label: 'System' },
  ];

  filters = {
    level: 'ALL' as LogLevel | 'ALL',
    component: 'ALL' as ComponentName | 'ALL',
  };

  logs: LogItem[] = [];

  ngOnInit(): void {
    this.spinner.show();
    // 🔥 start real-time polling
    this.realtime.start(3000);

    this.sub.add(
      this.realtime.logs$.subscribe((rows) => {
        this.logs = rows;
      })
    );
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }

  ngOnDestroy(): void {
    this.realtime.stop();
    this.sub.unsubscribe();
  }

  // ---------- Filtering ----------
  get filteredLogs(): LogItem[] {
    return this.logs.filter((l) => {
      const levelOk = this.filters.level === 'ALL' || l.level === this.filters.level;
      const compOk = this.filters.component === 'ALL' || l.component === this.filters.component;
      return levelOk && compOk;
    });
  }

  // ---------- Formatting ----------
  formatLine(l: LogItem): string {
    return `[${l.timestamp}] [${l.level}] [${l.component}] ${l.message}`;
  }

  // ---------- Export ----------
  exportLogs(): void {
    const lines = this.filteredLogs.map((l) => this.formatLine(l)).join('\n');
    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `system-logs-${new Date().toISOString().slice(0, 10)}.log`;
    a.click();

    URL.revokeObjectURL(url);
  }
}
