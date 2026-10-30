import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegistroOrdensProd } from './registro-ordens-prod';

describe('RegistroOrdensProd', () => {
  let component: RegistroOrdensProd;
  let fixture: ComponentFixture<RegistroOrdensProd>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistroOrdensProd],
    }).compileComponents();

    fixture = TestBed.createComponent(RegistroOrdensProd);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
