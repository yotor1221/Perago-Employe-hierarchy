import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PositionDetailsComponent } from './position-detail';

describe('PositionDetailComponent', () => {
  let component: PositionDetailsComponent;
  let fixture: ComponentFixture<PositionDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PositionDetailsComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(PositionDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
