
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GraphRoutingModule } from './graph-routing-module';
import { Graph } from './pages/graph/graph';
import { NewProject } from './pages/new-project/new-project';
import { ReactiveFormsModule } from '@angular/forms';
import { ProjectDetails } from './pages/project-details/project-details';
import { ProjectManagementModule } from '../project-management/project-management-module';

@NgModule({
  declarations: [
    Graph,
    NewProject,
    ProjectDetails
  ],
  imports: [
    CommonModule,
    GraphRoutingModule,
    ReactiveFormsModule,
    ProjectManagementModule
  ]
})
export class GraphModule { }
