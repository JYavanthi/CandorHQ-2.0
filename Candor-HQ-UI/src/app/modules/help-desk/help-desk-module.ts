import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HelpDeskRoutingModule } from './help-desk-routing-module';
import { HelpDesk } from './pages/help-desk/help-desk';


@NgModule({
  declarations: [
    HelpDesk
  ],
  imports: [
    CommonModule,
    HelpDeskRoutingModule
  ]
})
export class HelpDeskModule { }
