import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ChangeRequestRoutingModule } from './change-request-routing-module';
import { ChangeRequest } from './pages/change-request/change-request';
import { AddFilePopUP } from './pages/change-request/add-file-pop-up/add-file-pop-up';
import { FormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    ChangeRequest,
    AddFilePopUP
  ],
  imports: [
    CommonModule,
    ChangeRequestRoutingModule,
    FormsModule
  ]
})
export class ChangeRequestModule { }
