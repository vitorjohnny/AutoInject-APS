import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegistroItensPlanej } from './registro-itens-planej';

describe('RegistroItensPlanej', () => {
  let component: RegistroItensPlanej;
  let fixture: ComponentFixture<RegistroItensPlanej>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistroItensPlanej],
    }).compileComponents();

    fixture = TestBed.createComponent(RegistroItensPlanej);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
