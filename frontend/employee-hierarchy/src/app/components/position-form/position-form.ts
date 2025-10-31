import { Component, OnInit, OnDestroy } from '@angular/core'; // Import OnDestroy
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router'; // Import NavigationEnd
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar'; // Import MatSnackBar and MatSnackBarModule
import { PositionService } from '../../Services/position.service';
import { Position } from '../../models/position.model';
import { extractBackendErrorMessage } from '../../utils/error.helper'; // Import the helper
import { Subscription } from 'rxjs'; // Import Subscription for cleanup

@Component({
  selector: 'app-position-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSnackBarModule // Add MatSnackBarModule here
  ],
  templateUrl: "./position-form.html",
  styleUrl: "./position-form.css",
})
export class PositionFormComponent implements OnInit {
  form: FormGroup;
  positions: Position[] = [];
  isEdit = false;
  currentId?: number;
  private routerSubscription: Subscription = new Subscription();
  constructor(
    private fb: FormBuilder,
    private positionService: PositionService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      parentId: [null],
    });
  }

  ngOnInit() {
    // Subscribe to router events to react to navigation changes
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : null;

    if (id) {
      this.isEdit = true;
      this.currentId = id;
      this.loadPosition();
      this.loadParents();
    } else {
      this.isEdit = false;
      this.loadParents();
    }

    this.positionService.getAllPositions().subscribe({
      next: (positions) => {
        this.positions = this.isEdit
          ? positions.filter(p => p.id !== this.currentId)
          : positions;
      },
    })
  }


  loadPosition() {
    this.positionService.getPosition(this.currentId!).subscribe({
      next: (pos) => {
        this.form.patchValue(pos);
      },
      error: (err) => {
        const errorMessage = extractBackendErrorMessage(err);
        console.error('Error loading position:', errorMessage, err);
        this.snackBar.open(`Failed to load position: ${errorMessage}`, 'Close', { duration: 5000 });
        this.router.navigate(['/tree']);
      }
    });
  }

  loadParents() {
    this.positionService.getAllPositions().subscribe({
      next: (positions) => {
        this.positions = positions.filter(p => p.id !== this.currentId);
      },
      error: (err) => {
        const errorMessage = extractBackendErrorMessage(err);
        console.error('Error loading parents:', errorMessage, err);
        this.snackBar.open(`Failed to load parent positions: ${errorMessage}`, 'Close', { duration: 5000 });
      }
    });
  }



  onSubmit() {
    if (this.form.valid) {
      const rawValue = this.form.value;
      const payload = {
        name: rawValue.name?.trim() || '',
        description: rawValue.description?.trim() || null,
        parentId: rawValue.parentId ? Number(rawValue.parentId) : null
      };

      if (this.isEdit) {
        this.positionService.updatePosition(this.currentId!, payload).subscribe({
          next: () => {
            this.snackBar.open('Position updated successfully!', 'Close', { duration: 3000 });
            this.router.navigate(['/tree']);
          },
          error: (err) => {
            const errorMessage = extractBackendErrorMessage(err);
            console.error('Error updating position:', errorMessage, err);
            this.snackBar.open(`Failed to update position: ${errorMessage}`, 'Close', { duration: 5000 });
          }
        });
      } else {
        this.positionService.createPosition(payload).subscribe({
          next: () => {
            this.snackBar.open('Position created successfully!', 'Close', { duration: 3000 });
            this.router.navigate(['/tree']);
          },
          error: (err) => {
            const errorMessage = extractBackendErrorMessage(err);
            console.error('Error creating position:', errorMessage, err);
            this.snackBar.open(`Failed to create position: ${errorMessage}`, 'Close', { duration: 5000 });
          }
        });
      }
    } else {
      console.warn('Form is invalid!');
      this.snackBar.open('Please fill in all required fields correctly.', 'Close', { duration: 3000 });
    }
  }
}
