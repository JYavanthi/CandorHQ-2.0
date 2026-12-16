
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ChangeRequestRoutingModule } from './change-request-routing-module';

import { ChangeRequest } from './pages/change-request/change-request';
import { AddFilePopUP } from './pages/change-request/add-file-pop-up/add-file-pop-up';

import { NewChangeRequest } from './pages/new-change-request/new-change-request';
import { ApproveChangeRequest } from './pages/approve-change-request/approve-change-request';
import { ExecuteChangeRequest } from './pages/execute-change-request/execute-change-request';
import { ChangeRequestReports } from './pages/change-request-reports/change-request-reports';
import { MyAssignedTasks } from './my-assigned-tasks/my-assigned-tasks';
import { ReleaseChangeRequest } from './pages/release-change-request/release-change-request';

@NgModule({
  declarations: [
    ChangeRequest,
    AddFilePopUP,
    NewChangeRequest,
    ApproveChangeRequest,
    ExecuteChangeRequest,
    ChangeRequestReports,
    MyAssignedTasks,
    ReleaseChangeRequest
  ],
  imports: [
    CommonModule,
    FormsModule,
    ChangeRequestRoutingModule
  ]
})
export class ChangeRequestModule {}
