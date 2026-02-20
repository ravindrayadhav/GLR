import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';

import { AddRouterComponent, AddRouteResult } from '../add-router/add-router.component';
import { EditRouterComponent } from '../edit-router/edit-router.component';
import { DeleteRouterComponent } from '../delete-router/delete-router.component';



import { RoutingApiService } from '../../../../core/services/routing-api.service';
import { RoutingRealtimeService } from '../../../../core/services/routing-realtime.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
type RouteRule = {
  id: string;
  pattern: string;
  destination: string;
  priority: number;
  protocol: string;
  active: boolean;
  updatedAt?: string;
};

type DefaultRoutingConfig = {
  defaultHlr: string;
  failover: string;
  timeoutSeconds: number;
  maxRetries: number;
};

@Component({
  standalone: true,
  selector: 'app-routing-configuration',
  imports: [CommonModule, FormsModule,NgxSpinnerModule],
  templateUrl: './routing-configuration.component.html',
  styleUrl: './routing-configuration.component.scss',
})
export class RoutingConfigurationComponent implements OnInit, OnDestroy {
  title = 'Routing Configuration';
  subtitle = 'Overview of GLR system configuration and status';

  private sub = new Subscription();

  constructor(
    private spinner: NgxSpinnerService,
    private dialog: MatDialog,
    private api: RoutingApiService,
    private realtime: RoutingRealtimeService,
  ) {}

  // ✅ real-time source
  rules: RouteRule[] = [];

  // ✅ pagination (your same UI)
  tableData: RouteRule[] = [];
  pagedData: RouteRule[] = [];
  itemsPerPage = 5;
  currentPage = 1;

  hlrOptions = ['HLR-Primary', 'HLR-Secondary', 'HLR-US'];

  config: DefaultRoutingConfig = {
    defaultHlr: 'HLR-Primary',
    failover: 'Priority Based',
    timeoutSeconds: 30,
    maxRetries: 3,
  };

  private defaultConfigSnapshot: DefaultRoutingConfig = { ...this.config };

  ngOnInit(): void {
    this.spinner.show();
    // 1) initial load from API
    this.sub.add(
      this.api.getRules().subscribe({
        next: (rules) => this.realtime.setRules(rules),
        error: (e) => console.error('Failed to load rules', e),
      })
    );

    // 2) realtime subscription: whenever rules change, update table + pagination
    this.sub.add(
      this.realtime.rules$.subscribe((rules) => {
        this.rules = rules;
        this.tableData = [...rules];
        this.updatePagedData();
      })
    );
      setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  // ---------- Pagination (same logic) ----------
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

  // ---------- CRUD (real functionality) ----------


addRoute(): void {
  const dialogRef = this.dialog.open(AddRouterComponent, {
    width: '720px',
    maxWidth: '95vw',
    autoFocus: false,
    restoreFocus: false,
    panelClass: ['glr-dialog'],
    disableClose: true,
    data: { title: 'Add New Routing Rule' },
  });

  dialogRef.afterClosed().subscribe((payload: AddRouteResult | undefined) => {
    if (!payload) return;

    // ✅ Create a RouteRule for the table
    const newRule: RouteRule = {
      id: String(Date.now()), // POC unique id
      pattern: payload.pattern,
      destination: payload.destinationHlr, // map field
      priority: payload.priority,
      protocol: 'MAP', // POC default (or add to dialog if needed)
      active: true,    // POC default
      updatedAt: new Date().toISOString(),
    };

    // ✅ REAL-TIME UI update (table updates instantly + pagination will refresh)
    this.realtime.upsertRule(newRule);

    // optional: show newest item immediately
    this.currentPage = 1;
    this.updatePagedData();

    // ✅ Optional: call 3rd-party API (don’t block UI)
    // (JSONPlaceholder won’t persist, but call for demo)
    this.api.addRule({
      pattern: newRule.pattern,
      destination: newRule.destination,
      priority: newRule.priority,
      protocol: newRule.protocol,
      active: newRule.active,
      updatedAt: newRule.updatedAt,
    } as any).subscribe({
      next: () => {},
      error: (e) => console.error('3rd-party addRule failed', e),
    });
  });
}
editRule(rule: RouteRule): void {
  const dialogRef = this.dialog.open(EditRouterComponent, {
    width: '100%',
    maxWidth: '95vw',
    autoFocus: false,
    restoreFocus: false,
    panelClass: ['glr-dialog'],
    disableClose: true,
    data: { title: 'Edit Routing Rule', rule },
  });

  dialogRef.afterClosed().subscribe((updated: RouteRule | undefined) => {
    if (!updated) return;

    // ✅ ensure id is preserved (important)
    const merged: RouteRule = {
      ...rule,        // original (contains id)
      ...updated,     // edited fields
      id: rule.id,    // force keep same id
      updatedAt: new Date().toISOString(),
    };

    // ✅ REAL-TIME UI UPDATE (table + pagination refresh automatically)
    this.realtime.upsertRule(merged);

    // ✅ Optional: also call API (don’t block UI)
    this.api.updateRule(rule.id, merged).subscribe({
      next: (serverUpdated) => this.realtime.upsertRule(serverUpdated),
      error: (e) => console.error('Update failed', e),
    });
  });
}

  // addRoute(): void {
  //   const dialogRef = this.dialog.open(AddRouterComponent, {
  //     width: '720px',
  //     maxWidth: '95vw',
  //     autoFocus: false,
  //     restoreFocus: false,
  //     panelClass: ['glr-dialog'],
  //     disableClose: true,
  //     data: { title: 'Add New Routing Rule' },
  //   });

  //   dialogRef.afterClosed().subscribe((payload: Omit<RouteRule, 'id'> | undefined) => {
  //     if (!payload) return;

  //     this.api.addRule(payload).subscribe({
  //       next: (created) => {
  //         // ✅ updates table instantly
  //         this.realtime.upsertRule(created);
  //         // optional: jump to first page so user sees newest
  //         this.currentPage = 1;
  //         this.updatePagedData();
  //       },
  //       error: (e) => console.error('Add rule failed', e),
  //     });
  //   });
  // }

  // editRule(rule: RouteRule): void {
  //   const dialogRef = this.dialog.open(EditRouterComponent, {
  //     width: '100%',
  //     maxWidth: '95vw',
  //     autoFocus: false,
  //     restoreFocus: false,
  //     panelClass: ['glr-dialog'],
  //     disableClose: true,
  //     data: { title: 'Edit Routing Rule', rule },
  //   });

  //   dialogRef.afterClosed().subscribe((updatedPayload: Partial<RouteRule> | undefined) => {
  //     if (!updatedPayload) return;

  //     this.api.updateRule(rule.id, updatedPayload).subscribe({
  //       next: (updated) => this.realtime.upsertRule(updated),
  //       error: (e) => console.error('Update rule failed', e),
  //     });
  //   });
  // }

  deleteRule(rule: RouteRule): void {
    const dialogRef = this.dialog.open(DeleteRouterComponent, {
      width: '720px',
      maxWidth: '95vw',
      autoFocus: false,
      restoreFocus: false,
      panelClass: ['glr-dialog'],
      disableClose: true,
      data: { title: 'Delete Routing Rule', rule },
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;

      this.api.deleteRule(rule.id).subscribe({
        next: () => this.realtime.removeRule(rule.id),
        error: (e) => console.error('Delete rule failed', e),
      });
    });
  }

  saveConfig(): void {
    console.log('Saving routing config', this.config);
    this.defaultConfigSnapshot = { ...this.config };
    alert('Saved (POC)');
  }

  resetConfig(): void {
    this.config = { ...this.defaultConfigSnapshot };
  }
}
