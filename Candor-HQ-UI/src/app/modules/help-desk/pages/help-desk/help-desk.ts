
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { finalize } from 'rxjs';
import { IssueService } from '../../services/issue.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-help-desk',
  standalone: false,
  templateUrl: './help-desk.html',
  styleUrl: './help-desk.scss',
})
export class HelpDesk implements OnInit {

  issues: any[] = [];
  loading = false;
  errorMessage = '';

  selectedTab: 'OPEN' | 'CLOSED' = 'OPEN';

  constructor(
    private issueService: IssueService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loadIssues();
  }

  loadIssues(): void {

    this.loading = true;
    this.errorMessage = '';

    this.issueService.getAllIssues()
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({

        next: (response: any) => {

          console.log('Issue API Response:', response);

          // Handle API response
          const result = response?.data ?? response;

          this.issues = Array.isArray(result) ? result : [];

          console.log('Total Issues:', this.issues.length);
          console.log('Loaded Issues:', this.issues);

        },

        error: (error) => {

          console.error('Issue API Error:', error);

          this.issues = [];
          this.errorMessage = 'Unable to load issues. Please try again.';

        }

      });
  }

  selectTab(tab: 'OPEN' | 'CLOSED'): void {
    this.selectedTab = tab;
  }

  get filteredIssues(): any[] {

    return this.issues.filter(issue => {

      const status = (issue.status || '').toLowerCase().trim();

      return this.selectedTab === 'CLOSED'
        ? status === 'closed'
        : status !== 'closed';

    });

  }

  getIssueRaisedBy(issue: any): string {
    return issue.issuerisedby
      || issue.issueRaisedBy
      || issue.raisedBy
      || '-';
  }

  getIssueRaisedFor(issue: any): string {
    return issue.issuerisedfor
      || issue.issueRaiseFor
      || issue.issueSelectedfor
      || '-';
  }

  getCategory(issue: any): string {
    return issue.categoryName
      || issue.category
      || issue.categoryId
      || '-';
  }

  getPriority(issue: any): string {
    return issue.priorityName
      || issue.priority
      || issue.priorityid
      || '-';
  }

viewIssue(issueId: number): void {
  console.log('Clicked issue ID:', issueId);

  this.router.navigate([
    '/dashboard/help-desk/issue-details',
    issueId
  ]).then(success => {
    console.log('Navigation result:', success);
  }).catch(error => {
    console.error('Navigation error:', error);
  });
}

navigateToNewIssue(): void {
  console.log('New Issue button clicked');

  this.router.navigate(['new-issue'], {
    relativeTo: this.route
  }).then(success => {
    console.log('Navigation result:', success);
  }).catch(error => {
    console.error('Navigation error:', error);
  });
}}
