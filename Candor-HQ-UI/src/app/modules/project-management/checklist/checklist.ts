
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

interface ChecklistModel {
  checkListId: number;
  checkListTitle?: string | null;
  taskId?: number | null;
  projectMgmtId?: number | null;
  subTaskId?: number | null;
  mileStoneId?: number | null;
  projectLevel?: string | null;
  description?: string | null;
  createdBy?: number | null;
  createdDt?: string | null;
  modifiedBy?: number | null;
  modifiedDt?: string | null;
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
  selector: 'app-checklist',
  standalone: false,
  templateUrl: './checklist.html',
  styleUrl: './checklist.scss'
})
export class Checklist implements OnChanges {

  @Input() projectMgmtId = 0;

  private cdr = inject(ChangeDetectorRef);

  checkLists: ChecklistModel[] = [];
  tasks: TaskModel[] = [];
  milestones: MilestoneModel[] = [];

  checklistForm!: FormGroup;

  isLoading = false;
  isSaving = false;
  showForm = false;
  isEditMode = false;

  editingCheckListId: number | null = null;

  errorMessage = '';
  formErrorMessage = '';
  successMessage = '';

  constructor(
    private httpService: HttpServiceService,
    private fb: FormBuilder
  ) {
    this.checklistForm = this.fb.group({
      checkListTitle: ['', Validators.required],
      projectLevel: ['Project', Validators.required],

      taskId: [null],
      subTaskId: [null],
      mileStoneId: [null],

      description: [''],

      createdBy: [null]
    });
  }

  // =====================================
  // INPUT CHANGE
  // =====================================

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['projectMgmtId'] && this.projectMgmtId > 0) {
      this.getCheckLists();
      this.getTasks();
      this.getMilestones();
    }
  }

  // =====================================
  // GET CHECKLISTS
  // =====================================

  getCheckLists(): void {
    if (!this.projectMgmtId) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.httpService
      .httpGet(`/api/Project/GetCheckListsByProjectId/${this.projectMgmtId}`)
      .subscribe({
        next: (response: any) => {
          this.checkLists = response?.data ?? response ?? [];
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Get Checklists Error:', error);

          this.checkLists = [];
          this.isLoading = false;
          this.errorMessage = 'Unable to load project checklists.';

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
    this.editingCheckListId = null;

    this.checklistForm.reset({
      checkListTitle: '',
      projectLevel: 'Project',
      taskId: null,
      subTaskId: null,
      mileStoneId: null,
      description: '',
      createdBy: null
    });

    this.formErrorMessage = '';
    this.successMessage = '';
    this.showForm = true;

    this.cdr.markForCheck();
  }

  // =====================================
  // OPEN EDIT FORM
  // =====================================

  editCheckList(checkList: ChecklistModel): void {
    this.isEditMode = true;
    this.editingCheckListId = checkList.checkListId;

    this.checklistForm.patchValue({
      checkListTitle: checkList.checkListTitle ?? '',
      projectLevel: checkList.projectLevel ?? 'Project',
      taskId: checkList.taskId ?? null,
      subTaskId: checkList.subTaskId ?? null,
      mileStoneId: checkList.mileStoneId ?? null,
      description: checkList.description ?? '',
      createdBy: checkList.createdBy ?? null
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
    this.editingCheckListId = null;
    this.formErrorMessage = '';

    this.cdr.markForCheck();
  }

  // =====================================
  // SAVE CHECKLIST
  // =====================================

  saveCheckList(): void {
    if (this.checklistForm.invalid || this.isSaving) {
      this.checklistForm.markAllAsTouched();
      return;
    }

    const value = this.checklistForm.value;

    const payload = {
      checkListTitle: value.checkListTitle,
      projectMgmtId: this.projectMgmtId,

      taskId: value.taskId
        ? Number(value.taskId)
        : null,

      subTaskId: value.subTaskId
        ? Number(value.subTaskId)
        : null,

      mileStoneId: value.mileStoneId
        ? Number(value.mileStoneId)
        : null,

      projectLevel: value.projectLevel,
      description: value.description || null,

      createdBy: value.createdBy
        ? Number(value.createdBy)
        : null
    };

    this.isSaving = true;
    this.formErrorMessage = '';
    this.successMessage = '';

    // UPDATE CHECKLIST
    if (this.isEditMode && this.editingCheckListId !== null) {

      const checkListId = this.editingCheckListId;

      this.httpService
        .httpPut(`/api/Project/UpdateCheckList/${checkListId}`, {
          ...payload,
          checkListId
        })
        .subscribe({
          next: (response: any) => {
            this.isSaving = false;
            this.showForm = false;
            this.isEditMode = false;
            this.editingCheckListId = null;

            this.successMessage =
              response?.message || 'Checklist updated successfully.';

            this.getCheckLists();
            this.cdr.markForCheck();
          },
          error: (error) => {
            console.error('Update Checklist Error:', error);

            this.isSaving = false;
            this.formErrorMessage =
              error?.error?.message || 'Unable to update checklist.';

            this.cdr.markForCheck();
          }
        });

    } else {

      // ADD CHECKLIST
      this.httpService
        .httpPost('/api/Project/AddCheckList', payload)
        .subscribe({
          next: (response: any) => {
            this.isSaving = false;
            this.showForm = false;

            this.successMessage =
              response?.message || 'Checklist added successfully.';

            this.getCheckLists();
            this.cdr.markForCheck();
          },
          error: (error) => {
            console.error('Add Checklist Error:', error);

            this.isSaving = false;
            this.formErrorMessage =
              error?.error?.message || 'Unable to add checklist.';

            this.cdr.markForCheck();
          }
        });
    }
  }

  // =====================================
  // DELETE CHECKLIST
  // =====================================

  deleteCheckList(checkList: ChecklistModel): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${checkList.checkListTitle || 'this checklist'}"?`
    );

    if (!confirmed) return;

    this.errorMessage = '';
    this.successMessage = '';

    this.httpService
      .httpDelete(`/api/Project/DeleteCheckList/${checkList.checkListId}`)
      .subscribe({
        next: (response: any) => {
          this.successMessage =
            response?.message || 'Checklist deleted successfully.';

          this.getCheckLists();
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Delete Checklist Error:', error);

          this.errorMessage =
            error?.error?.message || 'Unable to delete checklist.';

          this.cdr.markForCheck();
        }
      });
  }

  // =====================================
  // GET TASK NAME
  // =====================================

  getTaskName(taskId: number | null | undefined): string {
    if (!taskId) return '-';

    const task = this.tasks.find(x => x.taskId === taskId);

    return task?.taskTitle || `Task ${taskId}`;
  }

  // =====================================
  // GET MILESTONE NAME
  // =====================================

  getMilestoneName(milestoneId: number | null | undefined): string {
    if (!milestoneId) return '-';

    const milestone = this.milestones.find(
      x => x.projMilestoneId === milestoneId
    );

    return milestone?.milestoneTitle || `Milestone ${milestoneId}`;
  }

}
