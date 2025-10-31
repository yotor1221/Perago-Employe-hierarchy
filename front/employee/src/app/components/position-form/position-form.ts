import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PositionService } from '../../../service/position';
import { Position } from '../../../model/position';

@Component({
  selector: 'app-position-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './position-form.html',
  styleUrls: ['./position-form.css']
})
export class PositionFormComponent implements OnInit, OnChanges {
  @Input() position: Position | null = null;
  @Input() isEditing: boolean = false;
  @Output() saved = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  positionForm: FormGroup;
  positions: Position[] = [];
  submitting: boolean = false;

  constructor(
    private fb: FormBuilder,
    private positionService: PositionService
  ) {
    this.positionForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadPositions();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['position'] && this.position && this.isEditing) {
      this.populateForm();
    } else if (!this.isEditing) {
      this.positionForm.reset({
        parentId: null
      });
    }
  }

  createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required]],
      parentId: [null]
    });
  }

  populateForm(): void {
    if (this.position) {
      this.positionForm.patchValue({
        name: this.position.name,
        description: this.position.description,
        parentId: this.position.parentId
      });
    }
  }

  loadPositions(): void {
    this.positionService.getAllPositions().subscribe({
      next: (positions) => {
        this.positions = positions;
      },
      error: (error) => {
        console.error('Error loading positions:', error);
      }
    });
  }

  onSubmit(): void {
    if (this.positionForm.valid && !this.submitting) {
      this.submitting = true;
      const formValue = this.positionForm.value;

      if (this.isEditing && this.position) {
        // Update existing position
        const updatedPosition: Position = {
          ...this.position,
          ...formValue
        };
        this.positionService.updatePosition(updatedPosition).subscribe({
          next: () => {
            this.saved.emit();
            this.positionForm.reset();
            this.submitting = false;
          },
          error: (error) => {
            console.error('Error updating position:', error);
            this.submitting = false;
          }
        });
      } else {
        // Create new position
        this.positionService.createPosition(formValue).subscribe({
          next: () => {
            this.saved.emit();
            this.positionForm.reset();
            this.submitting = false;
          },
          error: (error) => {
            console.error('Error creating position:', error);
            this.submitting = false;
          }
        });
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.cancel.emit();
  }

  deletePosition(): void {
    if (this.position && confirm('Are you sure you want to delete this position?')) {
      this.positionService.deletePosition(this.position.id).subscribe({
        next: () => {
          this.saved.emit();
        },
        error: (error) => {
          console.error('Error deleting position:', error);
        }
      });
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.positionForm.controls).forEach(key => {
      const control = this.positionForm.get(key);
      control?.markAsTouched();
    });
  }
}