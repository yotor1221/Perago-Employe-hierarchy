import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PositionService } from '../../../service/position';
import { Position } from '../../../model/position';
import { OrgTreeComponent } from '../org-tree/org-tree';
import { PositionFormComponent } from '../position-form/position-form';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, OrgTreeComponent, PositionFormComponent],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class HomeComponent implements OnInit {
  selectedPosition: Position | null = null;
  showForm: boolean = false;
  isEditing: boolean = false;

  constructor(private positionService: PositionService) { }

  ngOnInit(): void { }

  onPositionSelected(position: Position): void {
    this.selectedPosition = position;
    this.showForm = true;
    this.isEditing = true;
  }

  onAddNewPosition(): void {
    this.selectedPosition = null;
    this.showForm = true;
    this.isEditing = false;
  }

  onFormClosed(): void {
    this.showForm = false;
    this.selectedPosition = null;
  }

  onPositionSaved(): void {
    this.showForm = false;
    this.selectedPosition = null;
    // The tree will auto-refresh when components are re-rendered
  }
}