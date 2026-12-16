
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpServiceService } from '../../../../shared/services/http-service';

@Component({
  selector: 'app-my-assigned-tasks',
  standalone: false,
  templateUrl: './my-assigned-tasks.html',
  styleUrl: './my-assigned-tasks.scss'
})
export class MyAssignedTasks implements OnInit {

  tasks: any[] = [];

  isLoading = false;
  errorMessage = '';

  constructor(
    private httpService: HttpServiceService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadMyAssignedTasks();
  }

  // LOAD TASKS ASSIGNED OR FORWARDED TO LOGGED-IN USER
  loadMyAssignedTasks(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.httpService.httpGet(
      '/api/ChangeRequest/my-assigned-tasks'
    ).subscribe({

      next: (response: any) => {

        this.tasks = Array.isArray(response)
          ? response
          : [];

        this.isLoading = false;
        this.cdr.markForCheck();

      },

      error: (error: any) => {

        console.error('Error loading assigned tasks:', error);

        this.errorMessage =
          'Unable to load assigned tasks. Please try again.';

        this.isLoading = false;
        this.cdr.markForCheck();

      }

    });

  }

  // REFRESH TASK LIST
  refreshTasks(): void {
    this.loadMyAssignedTasks();
  }

  // GET TASK STATUS CLASS
  getStatusClass(status: string): string {

    switch (String(status || '').toLowerCase()) {

      case 'pending':
        return 'pending';

      case 'in progress':
        return 'in-progress';

      case 'completed':
        return 'completed';

      default:
        return 'default';

    }

  }

  // GET PICK STATUS CLASS
  getPickStatusClass(status: string): string {

    return String(status || '').toLowerCase() === 'picked'
      ? 'picked'
      : 'not-picked';

  }

  // PICK TASK
  pickTask(task: any): void {

    if (!task?.itcrexecId) return;

    this.httpService.httpPost(
      `/api/ChangeRequest/execution-plan/${task.itcrexecId}/pick`,
      {}
    ).subscribe({

      next: () => {
        this.loadMyAssignedTasks();
        this.cdr.markForCheck();
      },

      error: (error: any) => {
        console.error('Error picking task:', error);
        this.errorMessage =
          error?.error?.message || 'Unable to pick task.';
        this.cdr.markForCheck();
      }

    });

  }

  // START TASK
  startTask(task: any): void {

    if (!task?.itcrexecId) return;

    this.httpService.httpPost(
      `/api/ChangeRequest/execution-plan/${task.itcrexecId}/start`,
      {}
    ).subscribe({

      next: () => {
        this.loadMyAssignedTasks();
        this.cdr.markForCheck();
      },

      error: (error: any) => {
        console.error('Error starting task:', error);
        this.errorMessage =
          error?.error?.message || 'Unable to start task.';
        this.cdr.markForCheck();
      }

    });

  }

  // COMPLETE TASK
  completeTask(task: any): void {

    if (!task?.itcrexecId) return;

    const remarks = window.prompt(
      'Enter task completion remarks:'
    );

    if (remarks === null) return;

    this.httpService.httpPost(
      `/api/ChangeRequest/execution-plan/${task.itcrexecId}/complete`,
      { remarks }
    ).subscribe({

      next: () => {
        this.loadMyAssignedTasks();
        this.cdr.markForCheck();
      },

      error: (error: any) => {
        console.error('Error completing task:', error);
        this.errorMessage =
          error?.error?.message || 'Unable to complete task.';
        this.cdr.markForCheck();
      }

    });

  }

}
