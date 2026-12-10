
import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpServiceService } from '../../../../shared/services/http-service';

interface IssueModel {
  issueId: number;
  issueCode?: string | null;
  taskId?: number | null;
  projectMgmtId?: number | null;
  subTaskId?: number | null;
  mileStoneId?: number | null;
  projectLevel?: string | null;
  description?: string | null;
  priority?: string | null;
  impact?: string | null;
  dateOpened?: string | null;
  dateClosed?: string | null;
  completionDate?: string | null;
  issueOwner?: number | null;
  department?: string | null;
  status?: string | null;
  notes?: string | null;
  assignedTo?: number | null;
  assignedBy?: number | null;
  assignedOn?: string | null;
}

interface UserModel {
  userId: number;
  firstName: string;
  lastName: string;
  emailAddress?: string;
  designation?: string;
}

interface TaskModel {
  taskId: number;
  taskTitle: string;
}

interface MilestoneModel {
  projMilestoneId: number;
  milestoneTitle: string;
}

@Component({
  selector: 'app-issue-tracker',
  standalone: false,
  templateUrl: './issue-tracker.html',
  styleUrl: './issue-tracker.scss'
})
export class IssueTracker implements OnChanges {

  @Input() projectMgmtId = 0;

  private cdr = inject(ChangeDetectorRef);

  issues: IssueModel[] = [];
  users: UserModel[] = [];
  tasks: TaskModel[] = [];
  milestones: MilestoneModel[] = [];

  issueForm!: FormGroup;

  isLoading = false;
  isSaving = false;
  showForm = false;
  isEditMode = false;

  editingIssueId: number | null = null;
  deletingIssueId: number | null = null;

  errorMessage = '';
  formErrorMessage = '';
  successMessage = '';

  constructor(
    private httpService: HttpServiceService,
    private fb: FormBuilder
  ) {
    this.issueForm = this.fb.group({
      issueCode: [''],
      projectLevel: ['Project', Validators.required],

      taskId: [null],
      subTaskId: [null],
      mileStoneId: [null],

      description: ['', Validators.required],
      priority: ['Medium', Validators.required],
      impact: ['Medium', Validators.required],

      dateOpened: [this.getTodayDate(), Validators.required],
      dateClosed: [''],
      completionDate: [''],

      issueOwner: [null, Validators.required],
      department: [''],
      status: ['Open', Validators.required],
      notes: [''],

      assignedTo: [null, Validators.required],
      assignedBy: [null],
      assignedOn: [this.getTodayDate()]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['projectMgmtId'] && this.projectMgmtId > 0) {
      this.getIssues();
      this.getActiveUsers();
      this.getTasks();
      this.getMilestones();
    }
  }

  // =====================================
  // GET TODAY DATE
  // =====================================

  getTodayDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  formatDateForInput(date: string | null | undefined): string {
    if (!date) return '';

    return date.substring(0, 10);
  }

  // =====================================
  // GET ISSUES
  // =====================================

  getIssues(): void {
    if (!this.projectMgmtId) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.httpService
      .httpGet(`/api/Project/GetIssuesByProjectId/${this.projectMgmtId}`)
      .subscribe({
        next: (response: any) => {
          this.issues = response?.data ?? response ?? [];
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Get Issues Error:', error);
          this.issues = [];
          this.errorMessage = 'Unable to load project issues.';
          this.isLoading = false;
          this.cdr.markForCheck();
        }
      });
  }

  // =====================================
  // GET ACTIVE USERS
  // =====================================

  getActiveUsers(): void {
    this.httpService
      .httpGet('/api/Registration/GetActiveUsers')
      .subscribe({
        next: (response: any) => {
          this.users = response?.data ?? response ?? [];
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Get Users Error:', error);
          this.users = [];
          this.cdr.markForCheck();
        }
      });
  }

  // =====================================
  // GET TASKS
  // =====================================

  getTasks(): void {
    this.httpService
      .httpGet(`/api/Project/GetTasksByProjectId/${this.projectMgmtId}`)
      .subscribe({
        next: (response: any) => {
          this.tasks = response?.data ?? response ?? [];
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Get Tasks Error:', error);
          this.tasks = [];
          this.cdr.markForCheck();
        }
      });
  }

  // =====================================
  // GET MILESTONES
  // =====================================

  getMilestones(): void {
    this.httpService
      .httpGet(`/api/Project/GetMilestonesByProjectId/${this.projectMgmtId}`)
      .subscribe({
        next: (response: any) => {
          this.milestones = response?.data ?? response ?? [];
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Get Milestones Error:', error);
          this.milestones = [];
          this.cdr.markForCheck();
        }
      });
  }

  // =====================================
  // OPEN ADD FORM
  // =====================================

  openAddForm(): void {
    this.isEditMode = false;
    this.editingIssueId = null;

    this.issueForm.reset({
      issueCode: '',
      projectLevel: 'Project',
      taskId: null,
      subTaskId: null,
      mileStoneId: null,
      description: '',
      priority: 'Medium',
      impact: 'Medium',
      dateOpened: this.getTodayDate(),
      dateClosed: '',
      completionDate: '',
      issueOwner: null,
      department: '',
      status: 'Open',
      notes: '',
      assignedTo: null,
      assignedBy: null,
      assignedOn: this.getTodayDate()
    });

    this.formErrorMessage = '';
    this.successMessage = '';
    this.showForm = true;

    this.cdr.markForCheck();
  }

  // =====================================
  // OPEN EDIT FORM
  // =====================================

  editIssue(issue: IssueModel): void {
    this.isEditMode = true;
    this.editingIssueId = issue.issueId;

    this.issueForm.patchValue({
      issueCode: issue.issueCode ?? '',
      projectLevel: issue.projectLevel ?? 'Project',
      taskId: issue.taskId ?? null,
      subTaskId: issue.subTaskId ?? null,
      mileStoneId: issue.mileStoneId ?? null,
      description: issue.description ?? '',
      priority: issue.priority ?? 'Medium',
      impact: issue.impact ?? 'Medium',
      dateOpened: this.formatDateForInput(issue.dateOpened),
      dateClosed: this.formatDateForInput(issue.dateClosed),
      completionDate: this.formatDateForInput(issue.completionDate),
      issueOwner: issue.issueOwner ?? null,
      department: issue.department ?? '',
      status: issue.status ?? 'Open',
      notes: issue.notes ?? '',
      assignedTo: issue.assignedTo ?? null,
      assignedBy: issue.assignedBy ?? null,
      assignedOn: this.formatDateForInput(issue.assignedOn)
    });

    this.formErrorMessage = '';
    this.successMessage = '';
    this.showForm = true;

    this.cdr.markForCheck();
  }

  // =====================================
  // CLOSE FORM
  // =====================================

  closeForm(): void {
    if (this.isSaving) return;

    this.showForm = false;
    this.isEditMode = false;
    this.editingIssueId = null;
    this.formErrorMessage = '';

    this.cdr.markForCheck();
  }

  // =====================================
  // SAVE ISSUE
  // =====================================

  saveIssue(): void {
    if (this.issueForm.invalid || this.isSaving) {
      this.issueForm.markAllAsTouched();
      return;
    }

    const value = this.issueForm.value;

    const payload = {
      issueCode: value.issueCode || null,
      projectMgmtId: this.projectMgmtId,

      taskId: value.taskId ? Number(value.taskId) : null,
      subTaskId: value.subTaskId ? Number(value.subTaskId) : null,
      mileStoneId: value.mileStoneId ? Number(value.mileStoneId) : null,

      projectLevel: value.projectLevel,
      description: value.description,
      priority: value.priority,
      impact: value.impact,

      dateOpened: value.dateOpened
        ? `${value.dateOpened}T00:00:00`
        : null,

      dateClosed: value.dateClosed
        ? `${value.dateClosed}T00:00:00`
        : null,

      completionDate: value.completionDate
        ? `${value.completionDate}T00:00:00`
        : null,

      issueOwner: Number(value.issueOwner),
      department: value.department || null,
      status: value.status,
      notes: value.notes || null,

      assignedTo: Number(value.assignedTo),
      assignedBy: value.assignedBy
        ? Number(value.assignedBy)
        : null,

      assignedOn: value.assignedOn
        ? `${value.assignedOn}T00:00:00`
        : null
    };

    this.isSaving = true;
    this.formErrorMessage = '';
    this.successMessage = '';

    if (this.isEditMode && this.editingIssueId !== null) {

      const issueId = this.editingIssueId;

      this.httpService
        .httpPut(`/api/Project/UpdateIssue/${issueId}`, {
          ...payload,
          issueId
        })
        .subscribe({
          next: (response: any) => {
            this.isSaving = false;
            this.showForm = false;
            this.isEditMode = false;
            this.editingIssueId = null;

            this.successMessage =
              response?.message || 'Issue updated successfully.';

            this.getIssues();
            this.cdr.markForCheck();
          },
          error: (error) => {
            console.error('Update Issue Error:', error);

            this.isSaving = false;
            this.formErrorMessage =
              error?.error?.message || 'Unable to update issue.';

            this.cdr.markForCheck();
          }
        });

    } else {

      this.httpService
        .httpPost('/api/Project/AddIssue', payload)
        .subscribe({
          next: (response: any) => {
            this.isSaving = false;
            this.showForm = false;

            this.successMessage =
              response?.message || 'Issue added successfully.';

            this.getIssues();
            this.cdr.markForCheck();
          },
          error: (error) => {
            console.error('Add Issue Error:', error);

            this.isSaving = false;
            this.formErrorMessage =
              error?.error?.message || 'Unable to add issue.';

            this.cdr.markForCheck();
          }
        });
    }
  }

  // =====================================
  // DELETE ISSUE
  // =====================================

  deleteIssue(issue: IssueModel): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete issue ${issue.issueCode || issue.issueId}?`
    );

    if (!confirmed) return;

    this.deletingIssueId = issue.issueId;
    this.successMessage = '';
    this.errorMessage = '';

    this.httpService
      .httpDelete(`/api/Project/DeleteIssue/${issue.issueId}`)
      .subscribe({
        next: (response: any) => {
          this.deletingIssueId = null;

          this.successMessage =
            response?.message || 'Issue deleted successfully.';

          this.getIssues();
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Delete Issue Error:', error);

          this.deletingIssueId = null;
          this.errorMessage =
            error?.error?.message || 'Unable to delete issue.';

          this.cdr.markForCheck();
        }
      });
  }

  // =====================================
  // USER NAME
  // =====================================

  getUserName(userId: number | null | undefined): string {
    if (!userId) return '-';

    const user = this.users.find(x => x.userId === userId);

    return user
      ? `${user.firstName} ${user.lastName}`
      : `User ${userId}`;
  }

  // =====================================
  // TASK NAME
  // =====================================

  getTaskName(taskId: number | null | undefined): string {
    if (!taskId) return '-';

    const task = this.tasks.find(x => x.taskId === taskId);

    return task?.taskTitle || `Task ${taskId}`;
  }

  // =====================================
  // MILESTONE NAME
  // =====================================

  getMilestoneName(milestoneId: number | null | undefined): string {
    if (!milestoneId) return '-';

    const milestone = this.milestones.find(
      x => x.projMilestoneId === milestoneId
    );

    return milestone?.milestoneTitle || `Milestone ${milestoneId}`;
  }

  // =====================================
  // STATUS CLASS
  // =====================================

  getStatusClass(status: string | null | undefined): string {
    switch (status?.toLowerCase()) {
      case 'open':
        return 'open';
      case 'in progress':
        return 'progress';
      case 'resolved':
        return 'resolved';
      case 'closed':
        return 'closed';
      default:
        return 'open';
    }
  }

  // =====================================
  // PRIORITY CLASS
  // =====================================

  getPriorityClass(priority: string | null | undefined): string {
    switch (priority?.toLowerCase()) {
      case 'critical':
        return 'critical';
      case 'high':
        return 'high';
      case 'low':
        return 'low';
      default:
        return 'medium';
    }
  }

  // =====================================
  // IMPACT CLASS
  // =====================================

  getImpactClass(impact: string | null | undefined): string {
    switch (impact?.toLowerCase()) {
      case 'high':
        return 'high';
      case 'low':
        return 'low';
      default:
        return 'medium';
    }
  }
}
