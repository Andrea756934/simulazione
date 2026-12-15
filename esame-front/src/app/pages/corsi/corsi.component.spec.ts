import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CorsiComponent } from './corsi.component';

describe('CorsiComponent', () => {
  let component: CorsiComponent;
  let fixture: ComponentFixture<CorsiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CorsiComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CorsiComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
