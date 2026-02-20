import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { PolicyRulesRealtimeService, PolicyRule } from '../../../../core/services/policy-rules-realtime.service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';
import { MatDialog } from '@angular/material/dialog';
import { DeletePolicyComponent } from '../delete-policy/delete-policy.component';

type Option = { value: string; label: string };

@Component({
  standalone: true,
  selector: 'app-policy-rules',
  imports: [CommonModule, FormsModule,NgxSpinnerModule],
  templateUrl: './policy-rules.component.html',
  styleUrl: './policy-rules.component.scss',
})
export class PolicyRulesComponent implements OnInit, OnDestroy {
  title = 'Policy Rules';
  subtitle = 'Overview of GLR system configuration and status';

  private sub = new Subscription();

  matchConditions: Option[] = [
    { value: 'PLMN_ID', label: 'PLMN ID' },
    { value: 'IMSI_PREFIX', label: 'IMSI Prefix' },
    { value: 'OPERATION_TYPE', label: 'Operation Type' },
    { value: 'TIME_OF_DAY', label: 'Time of Day' },
  ];

  actions: Option[] = [
    { value: 'ALLOW', label: 'Allow' },
    { value: 'DENY', label: 'Deny' },
    { value: 'ROUTE_TO_SPECIFIC_HLR', label: 'Route to Specific HLR' },
    { value: 'CACHE_OVERRIDE_TTL', label: 'Cache Override TTL' },
  ];

  form = {
    ruleName: '',
    matchCondition: 'PLMN_ID',
    matchValue: '',
    action: 'ALLOW',
    priority: 100,
    enabled: true,
  };

  message: { type: 'success' | 'danger' | 'info'; text: string } | null = null;

  // ✅ realtime rows
  rules: PolicyRule[] = [];

  // ✅ pagination (your exact variables)
  tableData: PolicyRule[] = [];
  pagedData: PolicyRule[] = [];
  itemsPerPage = 5;
  currentPage = 1;

  constructor(private realtime: PolicyRulesRealtimeService,private spinner: NgxSpinnerService,private dialog: MatDialog,) {}

  ngOnInit(): void {
    this.spinner.show();
    // ✅ start polling third-party API
    this.realtime.startPolling(5000);

    // ✅ subscribe to realtime updates
    this.sub.add(
      this.realtime.rules$.subscribe((rows) => {
        this.rules = rows;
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

  // ---------------- Pagination (your exact logic) ----------------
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

  // ---------------- Actions ----------------
  createRule(): void {
    this.message = null;

    if (!this.form.ruleName || !this.form.matchValue) {
      this.message = { type: 'danger', text: 'Please fill Rule Name and Match Value.' };
      return;
    }

    const created: PolicyRule = {
      id: String(Date.now()),
      ruleName: this.form.ruleName.trim(),
      matchCondition: this.form.matchCondition,
      matchValue: this.form.matchValue.trim(),
      action: this.form.action,
      priority: Number(this.form.priority ?? 100),
      enabled: !!this.form.enabled,
      updatedAt: new Date().toISOString(),
    };

    // ✅ realtime insert
    this.realtime.upsert(created);

    // show newest
    this.currentPage = 1;
    this.updatePagedData();

    this.message = { type: 'success', text: 'Policy rule created (POC / realtime).' };

    // reset
    this.form = {
      ruleName: '',
      matchCondition: 'PLMN_ID',
      matchValue: '',
      action: 'ALLOW',
      priority: 100,
      enabled: true,
    };
  }

  // ✅ bi-toggle-on / bi-toggle-off action
  toggleEnabled(rule: PolicyRule): void {
    const updated: PolicyRule = {
      ...rule,
      enabled: !rule.enabled,
      updatedAt: new Date().toISOString(),
    };

    // ✅ realtime update
    this.realtime.upsert(updated);
  }

 deleteRule(rule: PolicyRule): void {
  const dialogRef = this.dialog.open(DeletePolicyComponent, {
    width: '100%',
    maxWidth: '520px',
    disableClose: true,
    autoFocus: false,
    data: {
      title: 'Delete Policy Rule',
      rule: { ...rule } // ✅ send copy
    }
  });

  dialogRef.afterClosed().subscribe((confirmed: boolean) => {
    if (!confirmed) return;

    // ✅ remove from realtime store after confirmation
    this.realtime.remove(rule.id);

    // optional: keep pagination stable
    this.updatePagedData();
  });
}

  
}
