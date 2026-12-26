
import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { IssueService } from '../../services/issue.service';

@Component({
  selector: 'app-new-issue',
  standalone: false,
  templateUrl: './new-issue.html',
  styleUrl: './new-issue.scss',
})
export class NewIssue implements OnInit {

  loading = false;
  categoryTypesLoading = false;
  submitting = false;

  errorMessage = '';
  successMessage = '';

  // Dropdown data
  categories: any[] = [];
  categoryTypes: any[] = [];
  priorities: any[] = [];
  plants: any[] = [];
  employees: any[] = [];

  // Logged-in user ID from GetLoggedInUser API
  loggedInUserId: number | null = null;
  loggedInUserLoading = false;

  // Selected dropdown values
  selectedRequestedFor = '';
  selectedEmployeeId: number | null = null;

  selectedPlantId: number | null = null;
  selectedCategoryId: number | null = null;
  selectedCategoryTypeId: number | null = null;
  selectedPriorityId: number | null = null;

  // Form fields
  source = '';
  shortDescription = '';
  detailedDescription = '';

  // Attachment
  selectedFile: File | null = null;

  constructor(
    private router: Router,
    private issueService: IssueService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadLoggedInUser();
    this.loadDropdowns();
    this.loadActiveUsers();
  }

  // Get currently logged-in user
  private loadLoggedInUser(): void {
    this.loggedInUserLoading = true;

    this.issueService.getLoggedInUser()
      .pipe(
        finalize(() => {
          this.loggedInUserLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response: any) => {
          if (response?.success && response?.data) {
            const userId = Number(response.data.userId);

            this.loggedInUserId =
              Number.isInteger(userId) && userId > 0
                ? userId
                : null;

            console.log('Logged-in User:', response.data);
            console.log('Logged-in User ID:', this.loggedInUserId);

            if (!this.loggedInUserId) {
              this.errorMessage =
                'Invalid logged-in user details.';
            }
          } else {
            this.loggedInUserId = null;
            this.errorMessage =
              response?.message ||
              'Unable to get logged-in user details.';
          }
        },
        error: (error: any) => {
          console.error('GetLoggedInUser API Error:', error);

          this.loggedInUserId = null;
          this.errorMessage =
            'Failed to get logged-in user details.';
        }
      });
  }

  // Extract data from API response
  private getResponseData(response: any): any[] {
    if (Array.isArray(response)) {
      return response;
    }

    if (Array.isArray(response?.data)) {
      return response.data;
    }

    return [];
  }

  // Load categories, priorities and plants
  loadDropdowns(): void {
    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      categories: this.issueService.getIssueCategories(),
      priorities: this.issueService.getIssuePriorities(),
      plants: this.issueService.getIssuePlants()
    })
    .pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: (response) => {
        this.categories = this.getResponseData(response.categories);
        this.priorities = this.getResponseData(response.priorities);
        this.plants = this.getResponseData(response.plants);

        console.log('Categories:', this.categories);
        console.log('Priorities:', this.priorities);
        console.log('Plants:', this.plants);
      },
      error: (error) => {
        console.error('Dropdown loading error:', error);

        this.errorMessage =
          'Unable to load dropdown data. Please try again.';
      }
    });
  }

  // Load active users for Select Employee dropdown
  private loadActiveUsers(): void {
    this.issueService.getAllActiveUsers()
      .subscribe({
        next: (response: any) => {
          this.employees = this.getResponseData(response);

          console.log('Active Users:', this.employees);
        },
        error: (error: any) => {
          console.error('GetAllActiveUsers API Error:', error);

          this.employees = [];

          this.errorMessage =
            'Unable to load active users. Please try again.';
        }
      });
  }

  // Load Category Types when Category changes
  onCategoryChange(event: Event): void {
    const categoryId = Number(
      (event.target as HTMLSelectElement).value
    );

    this.selectedCategoryId = categoryId || null;
    this.selectedCategoryTypeId = null;
    this.categoryTypes = [];
    this.errorMessage = '';

    if (!categoryId) {
      this.categoryTypesLoading = false;
      return;
    }

    this.categoryTypesLoading = true;

    this.issueService.getIssueCategoryTypes(categoryId)
      .pipe(
        finalize(() => {
          this.categoryTypesLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          this.categoryTypes = this.getResponseData(response);

          console.log('Category Types:', this.categoryTypes);
        },
        error: (error) => {
          console.error('Category Type API Error:', error);

          this.categoryTypes = [];

          this.errorMessage =
            'Unable to load category types. Please try again.';
        }
      });
  }

  // Handle Requested For selection
  onRequestedForChange(event: Event): void {
    this.selectedRequestedFor =
      (event.target as HTMLSelectElement).value;

    this.selectedEmployeeId = null;
  }

  // Handle file selection
  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.selectedFile =
      input.files && input.files.length > 0
        ? input.files[0]
        : null;

    console.log('Selected attachment:', this.selectedFile);
  }

  // Validate form
  isFormValid(): boolean {
    return (
      !!this.selectedRequestedFor &&
      (
        this.selectedRequestedFor !== 'other' ||
        this.selectedEmployeeId !== null
      ) &&
      this.selectedPlantId !== null &&
      this.selectedCategoryId !== null &&
      this.selectedCategoryTypeId !== null &&
      this.selectedPriorityId !== null &&
      this.shortDescription.trim().length > 0 &&
      this.detailedDescription.trim().length > 0
    );
  }

  // Submit Issue
  submitIssue(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.isFormValid()) {
      this.errorMessage = 'Please fill all required fields.';
      return;
    }

    // Ensure logged-in user details are available
    if (
      this.loggedInUserLoading ||
      !this.loggedInUserId ||
      this.loggedInUserId <= 0
    ) {
      this.errorMessage =
        'Logged-in user details are not available. Please try again.';
      return;
    }

    const payload = {
      IssueSelectedfor: this.selectedRequestedFor,

      // Logged-in user's UserID
      IssueRaisedBy: this.loggedInUserId,

      // Selected active user's UserID when Requested For is other
      IssueRaiseFor:
        this.selectedRequestedFor === 'other'
          ? this.selectedEmployeeId
          : null,

      PlantId: this.selectedPlantId,
      CategoryId: this.selectedCategoryId,
      CategoryTypId: this.selectedCategoryTypeId,
      Priority: this.selectedPriorityId,

      Source: this.source || null,

      IssueShotDesc: this.shortDescription.trim(),
      IssueDesc: this.detailedDescription.trim()
    };

    console.log('Create Issue Payload:', payload);

    this.submitting = true;

    this.issueService.createIssue(payload)
      .pipe(
        finalize(() => {
          this.submitting = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          console.log('Create Issue API Response:', response);

          if (response?.success === false) {
            this.errorMessage =
              response.message || 'Unable to create issue.';
            return;
          }

          this.successMessage = 'Issue created successfully.';

          alert('Issue created successfully.');

          this.router.navigate(['/dashboard/help-desk']);
        },
        error: (error) => {
          console.error('Create Issue API Error:', error);

          const validationErrors = error?.error?.errors;

          if (validationErrors) {
            this.errorMessage = Object.values(validationErrors)
              .flat()
              .join(' ');
          } else {
            this.errorMessage =
              error?.error?.message ||
              error?.error?.title ||
              'Unable to create issue. Please try again.';
          }
        }
      });
  }

  // Navigate back to Help Desk
  goBack(): void {
    this.router.navigate(['/dashboard/help-desk']);
  }

  // Cancel issue creation
  cancel(): void {
    this.goBack();
  }
}
