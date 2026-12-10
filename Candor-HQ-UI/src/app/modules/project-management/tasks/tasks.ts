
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

interface TaskModel {
  taskId: number;
  taskCode?: string | null;
  milestoneId: number;
  projectId: number;
  owner: number;
  empId: number;
  assignTo: number;
  duration: number;
  parentTaskId: number;
  plannedCost?: number | null;
  actualCost?: number | null;
  taskTitle: string | null;
  taskDesc?: string | null;
  priority?: string | null;
  status?: string | null;
  workHours?: string | null;
  startDt?: string | null;
  endDt?: string | null;
  completionDate?: string | null;
  projectphase?: string | null;
  isSubtask?: boolean | null;
  dependency?: string | null;
  additionalNotes?: string | null;
  responsible?: boolean | null;
  accountable?: boolean | null;
  consulted?: boolean | null;
  informed?: boolean | null;
}

interface UserModel {
  userId: number;
  firstName: string;
  lastName: string;
  emailAddress?: string;
  designation?: string;
}

interface MilestoneModel {
  projMilestoneId: number;
  milestoneTitle: string;
}

@Component({
  selector: 'app-tasks',
  standalone: false,
  templateUrl: './tasks.html',
  styleUrl: './tasks.scss',
})
export class Tasks implements OnChanges {

  @Input() projectMgmtId = 0;

  private cdr = inject(ChangeDetectorRef);

  tasks: TaskModel[] = [];
  users: UserModel[] = [];
  milestones: MilestoneModel[] = [];

  taskForm!: FormGroup;

  isLoading = false;
  isSaving = false;
  showForm = false;
  isEditMode = false;

  editingTaskId: number | null = null;
  deletingTaskId: number | null = null;

  errorMessage = '';
  formErrorMessage = '';
  successMessage = '';

  constructor(
    private httpService: HttpServiceService,
    private fb: FormBuilder
  ) {
    this.taskForm = this.fb.group({
      taskTitle: ['', Validators.required],
      taskDesc: [''],
      milestoneId: [null, Validators.required],

      owner: [null, Validators.required],
      assignTo: [null, Validators.required],
      empId: [null, Validators.required],

      duration: [1, [Validators.required, Validators.min(1)]],
      priority: ['Medium', Validators.required],
      status: ['Pending', Validators.required],

      startDt: ['', Validators.required],
      endDt: ['', Validators.required],

      workHours: [''],
      plannedCost: [null],
      actualCost: [null],

      responsible: [false],
      accountable: [false],
      consulted: [false],
      informed: [false],

      dependency: [''],
      additionalNotes: [''],
      projectphase: [''],
      isSubtask: [false]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['projectMgmtId'] && this.projectMgmtId > 0) {
      this.getTasks();
      this.getMilestones();
      this.getActiveUsers();
    }
  }

  // GET TASKS

  getTasks(): void {
    if (!this.projectMgmtId) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.httpService
      .httpGet(`/api/Project/GetTasksByProjectId/${this.projectMgmtId}`)
      .subscribe({
        next: (response: any) => {
          this.tasks = response?.data ?? response ?? [];
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Get Tasks Error:', error);
          this.tasks = [];
          this.errorMessage = 'Unable to load project tasks.';
          this.isLoading = false;
          this.cdr.markForCheck();
        }
      });
  }

  // GET MILESTONES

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

  // GET ACTIVE USERS

  getActiveUsers(): void {
    this.httpService
      .httpGet('/api/Registration/GetActiveUsers')
      .subscribe({
        next: (response: any) => {
          this.users = response?.data ?? response ?? [];
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Get Active Users Error:', error);
          this.users = [];
          this.cdr.markForCheck();
        }
      });
  }

  // OPEN ADD FORM

  openAddForm(): void {
    this.isEditMode = false;
    this.editingTaskId = null;

    this.taskForm.reset({
      taskTitle: '',
      taskDesc: '',
      milestoneId: null,
      owner: null,
      assignTo: null,
      empId: null,
      duration: 1,
      priority: 'Medium',
      status: 'Pending',
      startDt: '',
      endDt: '',
      workHours: '',
      plannedCost: null,
      actualCost: null,
      responsible: false,
      accountable: false,
      consulted: false,
      informed: false,
      dependency: '',
      additionalNotes: '',
      projectphase: '',
      isSubtask: false
    });

    this.formErrorMessage = '';
    this.successMessage = '';
    this.showForm = true;

    this.cdr.markForCheck();
  }

  // OPEN EDIT FORM

  editTask(task: TaskModel): void {
    this.isEditMode = true;
    this.editingTaskId = task.taskId;

    this.taskForm.patchValue({
      taskTitle: task.taskTitle ?? '',
      taskDesc: task.taskDesc ?? '',
      milestoneId: task.milestoneId,
      owner: task.owner,
      assignTo: task.assignTo,
      empId: task.empId,
      duration: task.duration,
      priority: task.priority ?? 'Medium',
      status: task.status ?? 'Pending',
      startDt: this.formatDateForInput(task.startDt),
      endDt: this.formatDateForInput(task.endDt),
      workHours: task.workHours ?? '',
      plannedCost: task.plannedCost ?? null,
      actualCost: task.actualCost ?? null,
      responsible: task.responsible ?? false,
      accountable: task.accountable ?? false,
      consulted: task.consulted ?? false,
      informed: task.informed ?? false,
      dependency: task.dependency ?? '',
      additionalNotes: task.additionalNotes ?? '',
      projectphase: task.projectphase ?? '',
      isSubtask: task.isSubtask ?? false
    });

    this.formErrorMessage = '';
    this.successMessage = '';
    this.showForm = true;

    this.cdr.markForCheck();
  }

  // FORMAT DATE

  formatDateForInput(date: string | null | undefined): string {
    if (!date) return '';

    return date.substring(0, 10);
  }

  // CLOSE FORM

  closeForm(): void {
    if (this.isSaving) return;

    this.showForm = false;
    this.isEditMode = false;
    this.editingTaskId = null;
    this.formErrorMessage = '';

    this.cdr.markForCheck();
  }

  // ADD / UPDATE TASK

  saveTask(): void {
    if (this.taskForm.invalid || this.isSaving) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const value = this.taskForm.value;

    if (new Date(value.endDt) < new Date(value.startDt)) {
      this.formErrorMessage = 'End date cannot be earlier than start date.';
      return;
    }

    const payload = {
      taskTitle: value.taskTitle,
      taskDesc: value.taskDesc || null,

      projectId: this.projectMgmtId,
      milestoneId: Number(value.milestoneId),

      owner: Number(value.owner),
      assignTo: Number(value.assignTo),
      empId: Number(value.empId),

      duration: Number(value.duration),
      parentTaskId: 0,

      priority: value.priority,
      prority: value.priority,
      status: value.status,

      startDt: value.startDt ? `${value.startDt}T00:00:00` : null,
      endDt: value.endDt ? `${value.endDt}T00:00:00` : null,

      workHours: value.workHours || null,
      plannedCost: value.plannedCost === '' ? null : value.plannedCost,
      actualCost: value.actualCost === '' ? null : value.actualCost,

      responsible: value.responsible,
      accountable: value.accountable,
      consulted: value.consulted,
      informed: value.informed,

      dependency: value.dependency || null,
      additionalNotes: value.additionalNotes || null,
      projectphase: value.projectphase || null,
      isSubtask: value.isSubtask
    };

    this.isSaving = true;
    this.formErrorMessage = '';
    this.successMessage = '';

    if (this.isEditMode && this.editingTaskId !== null) {

      const taskId = this.editingTaskId;

      this.httpService
        .httpPut(`/api/Project/UpdateTask/${taskId}`, {
          ...payload,
          taskId
        })
        .subscribe({
          next: (response: any) => {
            this.isSaving = false;
            this.showForm = false;
            this.isEditMode = false;
            this.editingTaskId = null;

            this.successMessage =
              response?.message || 'Task updated successfully.';

            this.getTasks();
            this.cdr.markForCheck();
          },
          error: (error) => {
            console.error('Update Task Error:', error);
            this.isSaving = false;
            this.formErrorMessage =
              error?.error?.message || 'Unable to update task.';
            this.cdr.markForCheck();
          }
        });

    } else {

      this.httpService
        .httpPost('/api/Project/AddTask', payload)
        .subscribe({
          next: (response: any) => {
            this.isSaving = false;
            this.showForm = false;

            this.successMessage =
              response?.message || 'Task added successfully.';

            this.getTasks();
            this.cdr.markForCheck();
          },
          error: (error) => {
            console.error('Add Task Error:', error);
            this.isSaving = false;
            this.formErrorMessage =
              error?.error?.message || 'Unable to add task.';
            this.cdr.markForCheck();
          }
        });
    }
  }

  // DELETE TASK

  deleteTask(task: TaskModel): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.taskTitle}"?`
    );

    if (!confirmed) return;

    this.deletingTaskId = task.taskId;
    this.successMessage = '';
    this.errorMessage = '';

    this.httpService
      .httpDelete(`/api/Project/DeleteTask/${task.taskId}`)
      .subscribe({
        next: (response: any) => {
          this.deletingTaskId = null;

          this.successMessage =
            response?.message || 'Task deleted successfully.';

          this.getTasks();
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Delete Task Error:', error);
          this.deletingTaskId = null;
          this.errorMessage =
            error?.error?.message || 'Unable to delete task.';
          this.cdr.markForCheck();
        }
      });
  }

  // USER NAME

  getUserName(userId: number | null | undefined): string {
    if (!userId) return '-';

    const user = this.users.find(x => x.userId === userId);

    return user
      ? `${user.firstName} ${user.lastName}`
      : `User ${userId}`;
  }

  // MILESTONE NAME

  getMilestoneName(milestoneId: number): string {
    const milestone = this.milestones.find(
      x => x.projMilestoneId === milestoneId
    );

    return milestone?.milestoneTitle || '-';
  }

  // STATUS CLASS

  getStatusClass(status: string | null | undefined): string {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'completed';
      case 'in progress':
        return 'progress';
      case 'on hold':
        return 'on-hold';
      case 'cancelled':
        return 'cancelled';
      default:
        return 'pending';
    }
  }

  // PRIORITY CLASS

  getPriorityClass(priority: string | null | undefined): string {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'high';
      case 'low':
        return 'low';
      default:
        return 'medium';
    }
  }
}
