
import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpServiceService } from '../../../../shared/services/http-service';

interface ProjectMilestoneModel {
  projMilestoneId: number;
  projectId: number;
  milestoneTitle: string | null;
  milestoneDesc: string | null;
  milestoneStatus: string | null;
  owner: number | null;
  priority: string | null;
  status: string | null;
  startDt: string | null;
  endDt: string | null;
  actualStartDt: string | null;
  actualEndDt: string | null;
  isActive: boolean | null;
}

interface RegisteredUser {
  userId: number;
  firstName: string;
  lastName: string;
  emailAddress: string;
  designation: string | null;
}

@Component({
  selector: 'app-milestones',
  standalone: false,
  templateUrl: './milestones.html',
  styleUrl: './milestones.scss',
})
export class Milestones implements OnInit, OnChanges {

  private cdr = inject(ChangeDetectorRef);

  constructor(
    private httpService: HttpServiceService,
    private fb: FormBuilder
  ) {
    this.milestoneForm = this.fb.group({
      milestoneTitle: ['', Validators.required],
      milestoneDesc: [''],
      owner: [null],
      priority: ['', Validators.required],
      status: ['Not Started', Validators.required],
      startDt: ['', Validators.required],
      endDt: ['', Validators.required]
    });
  }

  @Input() projectMgmtId: number = 0;

  milestones: ProjectMilestoneModel[] = [];
  users: RegisteredUser[] = [];

  milestoneForm: FormGroup;

  isLoading = false;
  isSaving = false;
  showAddForm = false;
  isEditMode = false;

  editingMilestoneId: number | null = null;
  deletingMilestoneId: number | null = null;

  errorMessage = '';
  formErrorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.getActiveUsers();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['projectMgmtId'] && this.projectMgmtId > 0) {
      this.getMilestones();
    }
  }

  // =====================================
  // GET ACTIVE REGISTERED USERS
  // =====================================

  getActiveUsers(): void {
    this.httpService
      .httpGet('/api/Registration/GetActiveUsers')
      .subscribe({
        next: (response: any) => {
          this.users = response?.data ?? [];

          console.log('Active Registered Users:', this.users);

          this.cdr.markForCheck();
        },
        error: (error: any) => {
          console.error('Get Active Users API Error:', error);
          this.users = [];
          this.cdr.markForCheck();
        }
      });
  }

  // =====================================
  // GET OWNER NAME
  // =====================================

  getOwnerName(ownerId: number | null): string {
    if (!ownerId) return '-';

    const user = this.users.find(x => x.userId === ownerId);

    return user
      ? `${user.firstName} ${user.lastName}`.trim()
      : `User #${ownerId}`;
  }

  // =====================================
  // GET MILESTONES
  // =====================================

  getMilestones(): void {
    if (!this.projectMgmtId) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.httpService
      .httpGet(`/api/Project/GetMilestonesByProjectId/${this.projectMgmtId}`)
      .subscribe({
        next: (response: any) => {
          this.milestones = response?.data ?? response ?? [];
          this.isLoading = false;

          console.log('Project Milestones:', this.milestones);
          this.cdr.markForCheck();
        },
        error: (error: any) => {
          console.error('Milestones API Error:', error);
          this.milestones = [];
          this.errorMessage = 'Unable to load project milestones.';
          this.isLoading = false;
          this.cdr.markForCheck();
        }
      });
  }

  // =====================================
  // OPEN ADD FORM
  // =====================================

  openAddForm(): void {
    this.isEditMode = false;
    this.editingMilestoneId = null;
    this.formErrorMessage = '';

    this.milestoneForm.reset({
      milestoneTitle: '',
      milestoneDesc: '',
      owner: null,
      priority: '',
      status: 'Not Started',
      startDt: '',
      endDt: ''
    });

    this.showAddForm = true;
    this.cdr.markForCheck();
  }

  // =====================================
  // OPEN EDIT FORM
  // =====================================

  editMilestone(milestone: ProjectMilestoneModel): void {
    this.isEditMode = true;
    this.editingMilestoneId = milestone.projMilestoneId;
    this.formErrorMessage = '';

    this.milestoneForm.reset({
      milestoneTitle: milestone.milestoneTitle || '',
      milestoneDesc: milestone.milestoneDesc || '',
      owner: milestone.owner,
      priority: milestone.priority || '',
      status: milestone.status || 'Not Started',
      startDt: this.formatDateForInput(milestone.startDt),
      endDt: this.formatDateForInput(milestone.endDt)
    });

    this.showAddForm = true;
    this.cdr.markForCheck();
  }

  // =====================================
  // DATE FORMAT
  // =====================================

  formatDateForInput(date: string | null): string {
    if (!date) return '';

    return date.substring(0, 10);
  }

  // =====================================
  // CLOSE FORM
  // =====================================

  closeForm(): void {
    if (this.isSaving) return;

    this.showAddForm = false;
    this.formErrorMessage = '';
    this.isEditMode = false;
    this.editingMilestoneId = null;

    this.cdr.markForCheck();
  }

  // =====================================
  // ADD / UPDATE MILESTONE
  // =====================================

  saveMilestone(): void {
    if (this.milestoneForm.invalid || this.isSaving) {
      this.milestoneForm.markAllAsTouched();
      return;
    }

    const formValue = this.milestoneForm.value;

    if (new Date(formValue.endDt) < new Date(formValue.startDt)) {
      this.formErrorMessage = 'End date cannot be earlier than start date.';
      return;
    }

    const payload: any = {
      projectId: this.projectMgmtId,
      milestoneTitle: formValue.milestoneTitle,
      milestoneDesc: formValue.milestoneDesc,
      milestoneStatus: formValue.status,
      owner: formValue.owner ? Number(formValue.owner) : null,
      priority: formValue.priority,
      status: formValue.status,
      startDt: `${formValue.startDt}T00:00:00`,
      endDt: `${formValue.endDt}T00:00:00`,
      isActive: true
    };

    this.isSaving = true;
    this.formErrorMessage = '';
    this.successMessage = '';

    this.cdr.markForCheck();

    // UPDATE MILESTONE
    if (this.isEditMode && this.editingMilestoneId !== null) {
      const id = this.editingMilestoneId;

      payload.projMilestoneId = id;

      this.httpService
        .httpPut(`/api/Project/UpdateMilestone/${id}`, payload)
        .subscribe({
          next: (response: any) => {
            this.isSaving = false;
            this.showAddForm = false;
            this.isEditMode = false;
            this.editingMilestoneId = null;

            this.successMessage =
              response?.message || 'Milestone updated successfully.';

            this.getMilestones();
            this.cdr.markForCheck();
          },
          error: (error: any) => {
            console.error('Update Milestone API Error:', error);

            this.isSaving = false;
            this.formErrorMessage =
              error?.error?.message || 'Unable to update milestone.';

            this.cdr.markForCheck();
          }
        });

    } else {
      // ADD MILESTONE
      this.httpService
        .httpPost('/api/Project/AddMilestone', payload)
        .subscribe({
          next: (response: any) => {
            this.isSaving = false;
            this.showAddForm = false;

            this.successMessage =
              response?.message || 'Milestone added successfully.';

            this.getMilestones();
            this.cdr.markForCheck();
          },
          error: (error: any) => {
            console.error('Add Milestone API Error:', error);

            this.isSaving = false;
            this.formErrorMessage =
              error?.error?.message || 'Unable to add milestone.';

            this.cdr.markForCheck();
          }
        });
    }
  }

  // =====================================
  // DELETE MILESTONE
  // =====================================

  deleteMilestone(milestone: ProjectMilestoneModel): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${milestone.milestoneTitle}"?`
    );

    if (!confirmed) return;

    this.deletingMilestoneId = milestone.projMilestoneId;
    this.errorMessage = '';
    this.successMessage = '';

    this.cdr.markForCheck();

    this.httpService
      .httpDelete(`/api/Project/DeleteMilestone/${milestone.projMilestoneId}`)
      .subscribe({
        next: (response: any) => {
          this.deletingMilestoneId = null;

          this.successMessage =
            response?.message || 'Milestone deleted successfully.';

          this.getMilestones();
          this.cdr.markForCheck();
        },
        error: (error: any) => {
          console.error('Delete Milestone API Error:', error);

          this.deletingMilestoneId = null;
          this.errorMessage =
            error?.error?.message || 'Unable to delete milestone.';

          this.cdr.markForCheck();
        }
      });
  }

  // =====================================
  // STATUS CSS
  // =====================================

  getStatusClass(status: string | null): string {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'completed';
      case 'in progress':
        return 'progress';
      case 'not started':
        return 'not-started';
      case 'on hold':
        return 'on-hold';
      default:
        return 'not-started';
    }
  }

  // =====================================
  // PRIORITY CSS
  // =====================================

  getPriorityClass(priority: string | null): string {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'high';
      case 'medium':
        return 'medium';
      case 'low':
        return 'low';
      default:
        return '';
    }
  }
}
