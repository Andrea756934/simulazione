import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssegnazioniComponent } from './assegnazioni.component';

describe('AssegnazioniComponent', () => {
  let component: AssegnazioniComponent;
  let fixture: ComponentFixture<AssegnazioniComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssegnazioniComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AssegnazioniComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
