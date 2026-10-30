import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegistroProdutos } from './registro-produtos';

describe('RegistroProdutos', () => {
  let component: RegistroProdutos;
  let fixture: ComponentFixture<RegistroProdutos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistroProdutos],
    }).compileComponents();

    fixture = TestBed.createComponent(RegistroProdutos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
