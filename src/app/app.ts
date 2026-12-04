import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { Navbar } from './shared/components/navbar/navbar';
import { CommandPalette } from './shared/components/command-palette/command-palette';

@Component({
  imports: [RouterOutlet, Navbar, ToastModule, ConfirmDialogModule, CommandPalette],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly title = signal('auto-inject-angular');
}
