import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegistroMoldes } from './registro-moldes';

describe('RegistroMoldes', () => {
  let component: RegistroMoldes;
  let fixture: ComponentFixture<RegistroMoldes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistroMoldes],
    }).compileComponents();

    fixture = TestBed.createComponent(RegistroMoldes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
