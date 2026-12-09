
import { Component } from '@angular/core';

@Component({
  selector: 'app-change-request',
  standalone: false,
  templateUrl: './change-request.html',
  styleUrl: './change-request.scss'
})
export class ChangeRequest {

  activeTab = 'reports';

  searchText = '';

  assignedToMe = false;

  filters = {
    plant: '',
    category: '',
    classification: '',
    priority: ''
  };

  plants: string[] = [
    'Bangalore',
    'Mumbai',
    'Pune',
    'Hyderabad'
  ];

  categories: string[] = [
    'Software',
    'Hardware',
    'Network',
    'Infrastructure'
  ];

  classifications: string[] = [
    'Standard',
    'Normal',
    'Emergency'
  ];

  priorities: string[] = [
    'High',
    'Medium',
    'Low',
    'Critical'
  ];

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  moveFilter(direction: number): void {
    console.log('Filter navigation:', direction);
  }

  resetFilters(): void {

    this.filters = {
      plant: '',
      category: '',
      classification: '',
      priority: ''
    };

    this.searchText = '';
    this.assignedToMe = false;

  }

  toggleAssignedToMe(): void {
    this.assignedToMe = !this.assignedToMe;
  }

}
