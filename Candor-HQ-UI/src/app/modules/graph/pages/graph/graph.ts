
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { HttpServiceService } from '../../../../../shared/services/http-service';
import { Router } from '@angular/router';

interface Project {
  projectMgmtId: number;
  projectCode: string;
  projectName: string;
  projectOwner: number | null;
  startDt: string | null;
  endDt: string | null;
  status: string | null;
}

@Component({
  selector: 'app-graph',
  standalone: false,
  templateUrl: './graph.html',
  styleUrl: './graph.scss',
})
export class Graph implements OnInit {

  private cdr = inject(ChangeDetectorRef);

  projects: Project[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(
    private httpService: HttpServiceService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.getProjects();
  }

  getProjects(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.cdr.markForCheck();

    this.httpService.httpGet('/api/Project/GetAll').subscribe({

      next: (response: Project[]) => {

        console.log('Projects API Response:', response);

        this.projects = response || [];
        this.isLoading = false;

        this.cdr.markForCheck();

      },

      error: (error) => {

        console.error('Project API Error:', error);

        this.projects = [];
        this.errorMessage = 'Unable to load projects. Please try again.';
        this.isLoading = false;

        this.cdr.markForCheck();

      }

    });
  }

  getStatusClass(status: string | null): string {

    switch (status?.toLowerCase()) {

      case 'completed':
        return 'completed';

      case 'in progress':
        return 'progress';

      case 'cancel':
      case 'cancelled':
        return 'cancel';

      case 'pending approval':
        return 'pending';

      case 'discontinue':
        return 'cancel';

      default:
        return 'pending';
    }
  }

  openNewProject(): void {
    this.router.navigate(['/dashboard/graph/new-project']);
  }

  // Navigate to selected project details
  openProjectDetails(project: Project): void {

    if (!project.projectMgmtId) {
      return;
    }

    this.router.navigate([
      '/dashboard/graph/project-details',
      project.projectMgmtId
    ]);

  }

}
