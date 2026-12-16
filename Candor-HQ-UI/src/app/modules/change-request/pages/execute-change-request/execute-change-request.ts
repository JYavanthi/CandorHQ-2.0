
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpServiceService } from '../../../../../shared/services/http-service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-execute-change-request',
  standalone: false,
  templateUrl: './execute-change-request.html',
  styleUrl: './execute-change-request.scss',
})
export class ExecuteChangeRequest implements OnInit {

  isLoading = false;
  isSaving = false;
isApplyingTemplate = false;
appliedTemplateIds: number[] = [];
  successMessage = '';
  errorMessage = '';

  changeRequestId = 0;
  selectedTask: any = null;
changeRequestDetails: any = null;
templates: any[] = [];
selectedTemplateId: string = '';
templateDetails: any[] = [];
  activeTab: string = 'EXECUTE';

setActiveTab(tab: string): void {
  this.activeTab = tab;
  this.cdr.markForCheck();
}
  // SYSTEM LANDSCAPE MASTER DATA
  systemLandscapes: any[] = [];
// REGISTERED APPLICATION USERS
users: any[] = [];

// EXISTING EMPLOYEES (FOR OLD HISTORY RECORDS)
employees: any[] = [];
  // REGISTERED APPLICATION USERS

  taskForm: any = {
    sysLandscape: '',
    plannedStartDate: '',
    plannedEndDate: '',
    status: 'Pending',

    assignedTo: '',
    forwardStatus: 'Not Forwarded',
    forwardedTo: '',

    forwardedDate: '',
    forwardingReason: '',
    pickedStatus: 'Not Picked',
    pickedDate: '',

    actualStartDate: '',
    actualEndDate: '',

    notifyRequestor: false,

    executionStepName: '',
    executionStepDescription: '',
    remarks: ''
  };

  implementationTasks: any[] = [];
  executionPlanHistory: any[] = [];

  taskStatuses: string[] = [
    'Pending',
    'In Progress',
    'Completed',
    'On Hold'
  ];

  forwardStatuses: string[] = [
    'Not Forwarded',
    'Forwarded'
  ];

  pickedStatuses: string[] = [
    'Not Picked',
    'Picked'
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private httpService: HttpServiceService,
    private cdr: ChangeDetectorRef
  ) {}

ngOnInit(): void {

  // LOAD SYSTEM LANDSCAPE MASTER DATA
  this.loadSystemLandscapes();

  // LOAD ACTIVE REGISTERED USERS
  this.loadActiveUsers();

  // LOAD EMPLOYEES FOR OLD HISTORY RECORDS
  this.loadEmployees();

  // READ CHANGE REQUEST ID FROM QUERY PARAMETER
  this.route.queryParamMap.subscribe(params => {

    // READ ACTIVE TAB
    const tab = params.get('tab');

    this.activeTab = tab === 'HISTORY'
      ? 'HISTORY'
      : 'EXECUTE';

    // READ CHANGE REQUEST ID
    const id = Number(params.get('id'));

    if (!id || id <= 0) {
      this.errorMessage =
        'Change Request ID is missing. Please select a Change Request first.';

      this.cdr.markForCheck();
      return;
    }

    this.changeRequestId = id;

    // LOAD CURRENT CHANGE REQUEST DETAILS
    this.loadChangeRequestDetails();

    // LOAD EXECUTION DATA
    this.loadExecutionPlans();
    this.loadExecutionPlanHistory();

    this.cdr.markForCheck();

  });
}

  // LOAD SYSTEM LANDSCAPE DROPDOWN
  loadSystemLandscapes(): void {

    this.httpService
      .httpGet('/api/SysLandscape')
      .subscribe({

        next: (response: any) => {

          this.systemLandscapes = Array.isArray(response)
            ? response
            : [];

          this.cdr.markForCheck();
        },

        error: (error: any) => {

          console.error('Load System Landscape error:', error);

          this.systemLandscapes = [];

          this.errorMessage =
            'Unable to load System Landscape data.';

          this.cdr.markForCheck();
        }
      });
  }

  // LOAD ACTIVE REGISTERED APPLICATION USERS
  loadActiveUsers(): void {

    this.httpService
      .httpGet('/api/Auth/GetAllActiveUsers')
      .subscribe({

        next: (response: any) => {

          this.users =
            response?.success && Array.isArray(response.data)
              ? response.data
              : [];

          this.cdr.markForCheck();
        },

        error: (error: any) => {

          console.error('Load registered users error:', error);

          this.users = [];

          this.errorMessage =
            'Unable to load registered users.';

          this.cdr.markForCheck();
        }
      });
  }
// LOAD EMPLOYEES FOR OLD EXECUTION HISTORY RECORDS
loadEmployees(): void {
  this.httpService
    .httpGet('/api/Employee')
    .subscribe({
      next: (response: any) => {
        this.employees = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : [];

        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Load employees error:', error);
        this.employees = [];
        this.cdr.markForCheck();
      }
    });
}
  // GET REGISTERED USER NAME BY USER ID
// GET REGISTERED USER NAME BY USER ID
// GET NAME FROM REGISTERED USERS OR LEGACY EMPLOYEE RECORDS
getUserName(userId: number | string | null | undefined): string {

  if (userId === null || userId === undefined || userId === '') {
    return '-';
  }

  const id = Number(userId);

  if (!Number.isFinite(id)) {
    return '-';
  }

  // First check registered application users
  const user = this.users.find(
    item => Number(item.userId) === id
  );

  if (user) {
    return user.fullName ||
      [user.firstName, user.middleName, user.lastName]
        .filter(Boolean)
        .join(' ') || '-';
  }

  // If not found, check legacy Employee records
  const employee = this.employees.find(
    item => Number(
      item.employeeId ??
      item.employee_ID ??
      item.employeeID
    ) === id
  );

  if (!employee) {
    return `User ID: ${id}`;
  }

  return employee.fullName ||
    employee.name ||
    employee.employeeName ||
    [
      employee.firstName,
      employee.middleName,
      employee.lastName
    ].filter(Boolean).join(' ') ||
    `Employee ID: ${id}`;
}

// BACKWARD COMPATIBILITY
getEmployeeName(userId: number | null | undefined): string {
  return this.getUserName(userId);
}

// LOAD CURRENT CHANGE REQUEST DETAILS
loadChangeRequestDetails(): void {
  this.httpService
    .httpGet(`/api/ChangeRequest/${this.changeRequestId}`)
    .subscribe({
      next: (response: any) => {
        this.changeRequestDetails = response;

        const supportId = Number(response.supportId);
        const categoryId = Number(response.categoryId);
        const categoryTypId = Number(response.categoryTypeId);

        if (supportId && categoryId && categoryTypId) {
          this.loadTemplates(supportId, categoryId, categoryTypId);
        } else {
          this.errorMessage =
            'Support, Category or Category Type is missing.';
        }

        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Load Change Request details error:', error);
        this.errorMessage = 'Unable to load Change Request details.';
        this.cdr.markForCheck();
      }
    });
}

// LOAD ACTIVE TASK TEMPLATES
loadTemplates(
  supportId: number,
  categoryId: number,
  categoryTypId: number
): void {
  this.httpService
    .httpGet(
      `/api/ChangeRequest/templates?supportId=${supportId}&categoryId=${categoryId}&categoryTypId=${categoryTypId}`
    )
    .subscribe({
      next: (response: any) => {
        this.templates = Array.isArray(response) ? response : [];
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Load templates error:', error);
        this.templates = [];
        this.cdr.markForCheck();
      }
    });
}

// LOAD SELECTED TEMPLATE DETAILS
// LOAD AND SAVE ALL SELECTED TEMPLATE TASKS
onTemplateChange(): void {

  this.templateDetails = [];
  this.errorMessage = '';
  this.successMessage = '';

  if (!this.selectedTemplateId) {
    return;
  }

  const templateId = Number(this.selectedTemplateId);

  if (this.appliedTemplateIds.includes(templateId)) {
    this.errorMessage = 'This template has already been applied.';
    return;
  }

  if (this.isApplyingTemplate) {
    return;
  }

  this.isApplyingTemplate = true;

  this.httpService
    .httpGet(`/api/ChangeRequest/templates/${templateId}/details`)
    .subscribe({

      next: (response: any) => {

        this.templateDetails = Array.isArray(response)
          ? response
          : [];

        if (this.templateDetails.length === 0) {
          this.isApplyingTemplate = false;
          this.errorMessage = 'No active tasks found in this template.';
          this.cdr.markForCheck();
          return;
        }

        const requests = this.templateDetails.map((detail: any) => {

          const payload = {
            itcrid: this.changeRequestId,
            sysLandscape: detail.sysLandscapeId,

            executionStepName: detail.taskName || '',
            executionStepDesc: detail.taskDesc || '',

            assignedTo: null,
            startDt: null,
            endDt: null,

            status: 'Pending',

            forwardStatus: 'Not Forwarded',
            forwardedTo: null,
            forwardedDt: null,
            reasonForwarded: null,

            pickedStatus: 'Not Picked',
            pickedDt: null,

            actualStartDt: null,
            actualEndDt: null,

            remarks: null
          };

          return this.httpService.httpPost(
            '/api/ChangeRequest/execution-plan',
            payload
          );

        });

        forkJoin(requests).subscribe({

          next: () => {

            this.isApplyingTemplate = false;
            this.appliedTemplateIds.push(templateId);

            this.successMessage =
              `${this.templateDetails.length} tasks added successfully.`;

            this.clearFormValues();

            this.loadExecutionPlans();

            this.cdr.markForCheck();
          },

          error: (error: any) => {

            console.error('Save template tasks error:', error);

            this.isApplyingTemplate = false;

            this.errorMessage =
              'Unable to save all template tasks. Please check the saved tasks before retrying.';

            this.cdr.markForCheck();
          }

        });

      },

      error: (error: any) => {

        console.error('Load template details error:', error);

        this.isApplyingTemplate = false;
        this.errorMessage = 'Unable to load template details.';

        this.cdr.markForCheck();
      }

    });
}
  // BACK TO CHANGE REQUEST DASHBOARD
  goBack(): void {
    this.router.navigate(['/dashboard/change-request']);
  }

  // NAVIGATE BETWEEN CHANGE REQUEST TABS
goToTab(tab: string): void {

  if (tab === 'RFC') {
    this.router.navigate(
      ['/dashboard/change-request'],
      { queryParams: { id: this.changeRequestId } }
    );
  }

  else if (tab === 'APPROVAL') {
    this.router.navigate(
      ['/dashboard/change-request/approve'],
      { queryParams: { id: this.changeRequestId } }
    );
  }

}
  // LOAD EXECUTION PLANS
  loadExecutionPlans(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.httpService
      .httpGet(`/api/ChangeRequest/${this.changeRequestId}/execution-plans`)
      .subscribe({

        next: (response: any) => {

          this.implementationTasks = Array.isArray(response)
            ? response
            : [];

          this.isLoading = false;
          this.cdr.markForCheck();
        },

        error: (error: any) => {

          console.error('Load execution plans error:', error);

          this.errorMessage = 'Unable to load execution plans.';
          this.isLoading = false;

          this.cdr.markForCheck();
        }
      });
  }

  // LOAD EXECUTION PLAN HISTORY
  loadExecutionPlanHistory(): void {

    this.httpService
      .httpGet(
        `/api/ChangeRequest/${this.changeRequestId}/execution-plan-history`
      )
      .subscribe({

        next: (response: any) => {

          this.executionPlanHistory = Array.isArray(response)
            ? response
            : [];

          this.cdr.markForCheck();
        },

        error: (error: any) => {

          console.error('Load execution history error:', error);

          this.errorMessage = 'Unable to load execution history.';

          this.cdr.markForCheck();
        }
      });
  }

  // SELECT TASK FOR UPDATING
  selectTask(task: any): void {

    this.selectedTask = task;

    this.taskForm = {
      sysLandscape: task.sysLandscape ?? '',

      plannedStartDate: this.toDateInput(task.startDt),
      plannedEndDate: this.toDateInput(task.endDt),

      status: task.status || 'Pending',

      assignedTo: task.assignedTo ?? '',
      forwardStatus: task.forwardStatus || 'Not Forwarded',
      forwardedTo: task.forwardedTo ?? '',

      forwardedDate: this.toDateInput(task.forwardedDt),
      forwardingReason: task.reasonForwarded || '',

      pickedStatus: task.pickedStatus || 'Not Picked',
      pickedDate: this.toDateInput(task.pickedDt),

      actualStartDate: this.toDateInput(task.actualStartDt),
      actualEndDate: this.toDateInput(task.actualEndDt),

      notifyRequestor: false,

      executionStepName: task.executionStepName || '',
      executionStepDescription: task.executionStepDesc || '',
      remarks: task.remarks || ''
    };

    this.successMessage = '';
    this.errorMessage = '';

    this.cdr.markForCheck();
  }

  // DATE CONVERSION FOR HTML DATE INPUT
  private toDateInput(value: any): string {

    if (!value) return '';

    return String(value).substring(0, 10);
  }

  // CONVERT DATE INPUT TO API DATE
  private toApiDate(value: string): string | null {

    if (!value) return null;

    return new Date(`${value}T00:00:00`).toISOString();
  }

  // FORWARD STATUS CHANGE
  onForwardStatusChange(): void {

    if (this.taskForm.forwardStatus === 'Not Forwarded') {

      this.taskForm.forwardedTo = '';
      this.taskForm.forwardedDate = '';
      this.taskForm.forwardingReason = '';
    }

    this.cdr.markForCheck();
  }

  // PICKED STATUS CHANGE
  onPickedStatusChange(): void {

    if (this.taskForm.pickedStatus === 'Not Picked') {

      this.taskForm.pickedDate = '';
    }

    this.cdr.markForCheck();
  }

  // CREATE OR UPDATE EXECUTION TASK
  saveTask(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (!this.changeRequestId) {

      this.errorMessage = 'Change Request ID is missing.';
      return;
    }

    if (!this.taskForm.executionStepName?.trim()) {

      this.errorMessage = 'Execution Step Name is required.';
      return;
    }

    const sysLandscape = Number(this.taskForm.sysLandscape);

    if (!sysLandscape || sysLandscape <= 0) {

      this.errorMessage = 'Please select a valid System Landscape.';
      return;
    }

    const assignedTo = this.taskForm.assignedTo
      ? Number(this.taskForm.assignedTo)
      : null;

    const forwardedTo = this.taskForm.forwardedTo
      ? Number(this.taskForm.forwardedTo)
      : null;

    if (
      this.taskForm.assignedTo &&
      (!assignedTo || assignedTo <= 0)
    ) {

      this.errorMessage = 'Assigned To must be a valid user ID.';
      return;
    }

    if (
      this.taskForm.forwardStatus === 'Forwarded' &&
      (!forwardedTo || forwardedTo <= 0)
    ) {

      this.errorMessage =
        'Please select a valid user in Forwarded To.';

      return;
    }


const payload: any = {

  itcrid: this.changeRequestId,
  sysLandscape: sysLandscape,

  executionStepName: this.taskForm.executionStepName.trim(),
  executionStepDesc: this.taskForm.executionStepDescription || '',

  assignedTo: assignedTo,

  startDt: this.toApiDate(this.taskForm.plannedStartDate),
  endDt: this.toApiDate(this.taskForm.plannedEndDate),

  status: this.taskForm.status,

  // FORWARDING DETAILS
  forwardStatus: this.taskForm.forwardStatus,
  forwardedTo: forwardedTo,
  forwardedDt: this.toApiDate(this.taskForm.forwardedDate),
  reasonForwarded: this.taskForm.forwardingReason || null,

  // PICKED DETAILS
  pickedStatus: this.taskForm.pickedStatus,
  pickedDt: this.toApiDate(this.taskForm.pickedDate),

  // ACTUAL EXECUTION DETAILS
  actualStartDt: this.toApiDate(this.taskForm.actualStartDate),
  actualEndDt: this.toApiDate(this.taskForm.actualEndDate),

  remarks: this.taskForm.remarks || null,

  // REQUESTOR EMAIL NOTIFICATION
  notifyRequestor: this.taskForm.notifyRequestor === true
};


    this.isSaving = true;

    if (this.selectedTask) {

      // UPDATE EXISTING TASK
      payload.itcrexecId = this.selectedTask.itcrexecId;

      this.httpService
        .httpPut(
          `/api/ChangeRequest/execution-plan/${this.selectedTask.itcrexecId}`,
          payload
        )
        .subscribe({

          next: () => {

            this.isSaving = false;

            this.successMessage =
              'Execution task updated successfully.';

            this.selectedTask = null;
            this.clearFormValues();

            this.loadExecutionPlans();
            this.loadExecutionPlanHistory();

            this.cdr.markForCheck();
          },

          error: (error: any) => {

            console.error('Update execution task error:', error);

            this.isSaving = false;

            this.errorMessage =
              'Unable to update execution task.';

            this.cdr.markForCheck();
          }
        });

    } else {

      // CREATE NEW TASK
      payload.itcrexecId = 0;

      this.httpService
        .httpPost('/api/ChangeRequest/execution-plan', payload)
        .subscribe({

          next: () => {

            this.isSaving = false;

            this.successMessage =
              'Execution task created successfully.';

            this.clearFormValues();

            this.loadExecutionPlans();
            this.loadExecutionPlanHistory();

            this.cdr.markForCheck();
          },

          error: (error: any) => {

            console.error('Create execution task error:', error);

            this.isSaving = false;

            this.errorMessage =
              'Unable to create execution task.';

            this.cdr.markForCheck();
          }
        });
    }
  }

  // RESET FORM VALUES
  private clearFormValues(): void {

    this.selectedTask = null;

    this.taskForm = {

      sysLandscape: '',
      plannedStartDate: '',
      plannedEndDate: '',
      status: 'Pending',

      assignedTo: '',
      forwardStatus: 'Not Forwarded',
      forwardedTo: '',

      forwardedDate: '',
      forwardingReason: '',
      pickedStatus: 'Not Picked',
      pickedDate: '',

      actualStartDate: '',
      actualEndDate: '',

      notifyRequestor: false,

      executionStepName: '',
      executionStepDescription: '',
      remarks: ''
    };
  }

  // GET CURRENT TASK STATUS FOR HISTORY

getHistoryCurrentStatus(history: any, index: number): string {

  const taskId = Number(history.itcrexecId);

  if (!taskId) {
    return '-';
  }

  // Find the next newer history record for the same task.
  const newerHistory = this.executionPlanHistory
    .slice(0, index)
    .find(item => Number(item.itcrexecId) === taskId);

  if (newerHistory) {
    return newerHistory.status || '-';
  }

  // For the newest history record, get the current task status.
  return this.getCurrentTaskStatus(taskId);
}

// GET CURRENT TASK STATUS
getCurrentTaskStatus(taskId: number | null | undefined): string {

  if (!taskId) {
    return '-';
  }

  const currentTask = this.implementationTasks.find(
    task => Number(task.itcrexecId) === Number(taskId)
  );

  return currentTask?.status || '-';
}
  // CLEAR FORM
  clearForm(): void {

    this.clearFormValues();

    this.errorMessage = '';
    this.successMessage = '';

    this.cdr.markForCheck();
  }
}
