import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProjectManagementRoutingModule } from './project-management-routing-module';
import { ProjectManagement } from './pages/project-management/project-management';
import { CheckListTemplate } from './check-list-template/check-list-template';
import { CheckListTempAdd } from './check-list-template/check-list-temp-add/check-list-temp-add';


@NgModule({
  declarations: [
    ProjectManagement,
    CheckListTemplate,
    CheckListTempAdd
  ],
  imports: [
    CommonModule,
    ProjectManagementRoutingModule
  ]
})
export class ProjectManagementModule { }
