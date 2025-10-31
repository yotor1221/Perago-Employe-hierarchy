import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PositionService } from '../../../service/position';
import { Position } from '../../../model/position';

@Component({
  selector: 'app-org-node',
  standalone: true,
  imports: [CommonModule, OrgNodeComponent], // Recursive import for standalone
  templateUrl: './org-node.html',
  styleUrls: ['./org-node.css']
})
export class OrgNodeComponent implements OnInit {
  @Input() position!: Position;
  @Input() level: number = 0;
  @Output() positionSelected = new EventEmitter<Position>();

  children: Position[] = [];
  isExpanded: boolean = true;
  loadingChildren: boolean = false;

  constructor(private positionService: PositionService) { }

  ngOnInit(): void {
    this.loadChildren();
  }

  loadChildren(): void {
    if (this.position.id) {
      this.loadingChildren = true;
      this.positionService.getChildren(this.position.id).subscribe({
        next: (children) => {
          this.children = children;
          this.loadingChildren = false;
        },
        error: (error) => {
          console.error('Error loading children:', error);
          this.loadingChildren = false;
        }
      });
    }
  }

  toggleExpanded(): void {
    this.isExpanded = !this.isExpanded;
  }

  onSelectPosition(): void {
    this.positionSelected.emit(this.position);
  }

  onChildPositionSelected(position: Position): void {
    this.positionSelected.emit(position);
  }

  get paddingLeft(): string {
    return `${this.level * 20}px`;
  }
}