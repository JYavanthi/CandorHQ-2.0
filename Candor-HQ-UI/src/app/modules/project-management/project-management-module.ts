
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { ProjectManagementRoutingModule } from './project-management-routing-module';
import { ProjectManagement } from './pages/project-management/project-management';
import { CheckListTemplate } from './check-list-template/check-list-template';
import { CheckListTempAdd } from './check-list-template/check-list-temp-add/check-list-temp-add';
import { Milestones } from './milestones/milestones';
import { Tasks } from './tasks/tasks';
import { IssueTracker } from './issue-tracker/issue-tracker';
import { Checklist } from './checklist/checklist';

@NgModule({
  declarations: [
    ProjectManagement,
    CheckListTemplate,
    CheckListTempAdd,
    Milestones,
    Tasks,
    IssueTracker,
    Checklist
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ProjectManagementRoutingModule
  ],
  exports: [
    Milestones,
    Tasks,
    IssueTracker,
    Checklist

  ]
})
export class ProjectManagementModule { }
