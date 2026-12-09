import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GraphRoutingModule } from './graph-routing-module';
import { Graph } from './pages/graph/graph';


@NgModule({
  declarations: [
    Graph
  ],
  imports: [
    CommonModule,
    GraphRoutingModule
  ]
})
export class GraphModule { }
