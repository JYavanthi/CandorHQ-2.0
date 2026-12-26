
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { IssueService } from '../../services/issue.service';

@Component({
  selector: 'app-issue-details',
  standalone: false,
  templateUrl: './issue-details.html',
  styleUrl: './issue-details.scss'
})
export class IssueDetails implements OnInit {

  issue: any = null;
  loading = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private issueService: IssueService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const issueId = Number(params.get('id'));

      if (!Number.isInteger(issueId) || issueId <= 0) {
        this.errorMessage = 'Invalid issue ID.';
        return;
      }

      this.loadIssue(issueId);
    });
  }

  loadIssue(issueId: number): void {
    this.loading = true;
    this.errorMessage = '';
    this.issue = null;

    this.issueService.getIssueById(issueId)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response: any) => {
          console.log('Issue Details API Response:', response);

          const result = response?.data ?? response?.Data ?? response;

          if (result && !Array.isArray(result) && typeof result === 'object') {
            this.issue = result;
            console.log('Selected Issue:', this.issue);
          } else {
            this.errorMessage = 'Issue details not found.';
          }
        },

        error: (error) => {
          console.error('Issue Details API Error:', error);
          this.errorMessage = 'Unable to load issue details. Please try again.';
        }
      });
  }

  goBack(): void {
    this.router.navigate(['/dashboard/help-desk']);
  }

  getValue(value: any): string {
    if (value === null || value === undefined || value === '') {
      return '-';
    }

    return String(value);
  }

  getRequestedFor(): string {
    return this.getValue(
      this.issue?.issueSelectedfor ||
      this.issue?.issueRaiseFor
    );
  }

  getStatusClass(): string {
    return (this.issue?.status || '').toLowerCase().replace(/\s+/g, '-');
  }
}
