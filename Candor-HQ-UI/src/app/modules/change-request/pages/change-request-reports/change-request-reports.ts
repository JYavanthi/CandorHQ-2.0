
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpServiceService } from '../../../../../shared/services/http-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-change-request-reports',
  standalone: false,
  templateUrl: './change-request-reports.html',
  styleUrl: './change-request-reports.scss',
})
export class ChangeRequestReports implements OnInit {

  isLoading = false;
  errorMessage = '';

  reportType = 'Summary Change Report';

  changeRequests: any[] = [];
  filteredChangeRequests: any[] = [];

  searchRfc = '';

  filters = {
    plant: '',
    category: '',
    classification: '',
    priority: '',
    startDate: '',
    endDate: '',
    stage: ''
  };

  plants = ['Bangalore', 'Mumbai', 'Pune', 'Hyderabad'];
  categories = ['Software', 'Hardware', 'Network', 'Infrastructure'];
  classifications = ['Standard', 'Normal', 'Emergency'];
  priorities = ['High', 'Medium', 'Low', 'Critical'];

  stages = [
    'Draft',
    'Pending Approval',
    'Approval Level 1',
    'Approval Level 2',
    'Approval Level 3',
    'Implemented',
    'Completed',
    'Released'
  ];

  summaryData = [
    { label: 'Pending Approval', count: 0 },
    { label: 'Approval Level 1', count: 0 },
    { label: 'Approval Level 2', count: 0 },
    { label: 'Approval Level 3', count: 0 }
  ];

  constructor(
    private httpService: HttpServiceService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.getChangeRequests();
  }

  // Back to Change Request dashboard
  goBack(): void {
    this.router.navigate(['/dashboard/change-request']);
  }

  // Export PDF using browser print
  exportPdf(): void {
    window.print();
  }

  // Excel export placeholder
  exportExcel(): void {
    console.log('Excel export requested');
  }

  // Load Change Request records
  getChangeRequests(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.httpService.httpGet('/api/ChangeRequest').subscribe({
      next: (response: any) => {
        this.changeRequests = Array.isArray(response) ? response : [];
        this.filteredChangeRequests = [...this.changeRequests];

        this.updateSummary();
        this.isLoading = false;

        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error loading Change Request Reports:', error);

        this.errorMessage = 'Unable to load Change Request reports. Please try again.';

        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Apply report filters
  applyFilters(): void {
    let data = [...this.changeRequests];

    if (this.searchRfc.trim()) {
      const search = this.searchRfc.trim().toLowerCase();

      data = data.filter(item =>
        String(item.crcode || '').toLowerCase().includes(search)
      );
    }

    if (this.filters.plant) {
      data = data.filter(item =>
        String(item.plantId) === this.filters.plant
      );
    }

    if (this.filters.category) {
      data = data.filter(item =>
        String(item.categoryId) === this.filters.category
      );
    }

    if (this.filters.classification) {
      data = data.filter(item =>
        String(item.classificationId) === this.filters.classification
      );
    }

    if (this.filters.priority) {
      data = data.filter(item =>
        String(item.priorityType) === this.filters.priority
      );
    }

    if (this.filters.stage) {
      data = data.filter(item =>
        String(item.stage || '').toLowerCase() ===
        this.filters.stage.toLowerCase()
      );
    }

    if (this.filters.startDate) {
      data = data.filter(item => {
        const date = this.getRequestDate(item);
        return date && date >= this.filters.startDate;
      });
    }

    if (this.filters.endDate) {
      data = data.filter(item => {
        const date = this.getRequestDate(item);
        return date && date <= this.filters.endDate;
      });
    }

    this.filteredChangeRequests = data;
    this.updateSummary();

    this.cdr.markForCheck();
  }

  private getRequestDate(item: any): string {
    const value = item.crdate || item.crrequestedDt;

    if (!value) {
      return '';
    }

    return String(value).substring(0, 10);
  }

  // Update summary counts
  updateSummary(): void {
    this.summaryData = [
      {
        label: 'Pending Approval',
        count: this.countByStage('Pending Approval')
      },
      {
        label: 'Approval Level 1',
        count: this.countByStage('Approval Level 1')
      },
      {
        label: 'Approval Level 2',
        count: this.countByStage('Approval Level 2')
      },
      {
        label: 'Approval Level 3',
        count: this.countByStage('Approval Level 3')
      }
    ];
  }

  private countByStage(stageName: string): number {
    return this.filteredChangeRequests.filter(item =>
      String(item.stage || '').toLowerCase() === stageName.toLowerCase()
    ).length;
  }

  // Reset filters
  resetFilters(): void {
    this.filters = {
      plant: '',
      category: '',
      classification: '',
      priority: '',
      startDate: '',
      endDate: '',
      stage: ''
    };

    this.searchRfc = '';

    this.filteredChangeRequests = [...this.changeRequests];

    this.updateSummary();
    this.cdr.markForCheck();
  }

  // Refresh report
  refreshReport(): void {
    this.getChangeRequests();
  }

}
