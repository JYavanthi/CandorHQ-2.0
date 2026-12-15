
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpServiceService } from '../../../../../shared/services/http-service';

@Component({
  selector: 'app-execute-change-request',
  standalone: false,
  templateUrl: './execute-change-request.html',
  styleUrl: './execute-change-request.scss',
})
export class ExecuteChangeRequest implements OnInit {

  isLoading = false;
  isSaving = false;

  successMessage = '';
  errorMessage = '';

  changeRequestId = 0;
  selectedTask: any = null;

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
this.loadEmployees();
    // READ CHANGE REQUEST ID FROM QUERY PARAMETER
    this.route.queryParamMap.subscribe(params => {

      const id = Number(params.get('id'));

      if (!id || id <= 0) {
        this.errorMessage =
          'Change Request ID is missing. Please select a Change Request first.';

        this.cdr.markForCheck();
        return;
      }

      this.changeRequestId = id;

      this.loadExecutionPlans();
      this.loadExecutionPlanHistory();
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

  // BACK TO CHANGE REQUEST DASHBOARD
  goBack(): void {
    this.router.navigate(['/dashboard/change-request']);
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

      forwardStatus: this.taskForm.forwardStatus,
      forwardedTo: forwardedTo,
      forwardedDt: this.toApiDate(this.taskForm.forwardedDate),
      reasonForwarded: this.taskForm.forwardingReason || null,

      pickedStatus: this.taskForm.pickedStatus,
      pickedDt: this.toApiDate(this.taskForm.pickedDate),

      actualStartDt: this.toApiDate(this.taskForm.actualStartDate),
      actualEndDt: this.toApiDate(this.taskForm.actualEndDate),

      remarks: this.taskForm.remarks || null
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
  getCurrentTaskStatus(taskId: number | null | undefined): string {

    if (!taskId) {
      return '-';
    }

    const currentTask = this.implementationTasks.find(
      task => task.itcrexecId === taskId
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
