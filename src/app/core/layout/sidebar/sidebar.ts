import { Component, computed, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { AuthService } from '../../services/auth';
import { LogoComponent } from '../../../shared/components/logo/logo';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [AsyncPipe, RouterLink, LogoComponent],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class SidebarComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  // usuário logado (o template assina com o pipe async)
  user$ = this.authService.currentUser$;

  // URL atual como signal: atualiza sozinho a cada navegação
  private url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  // "Projetos" fica ativo na lista e também dentro de um board
  projectsActive = computed(
    () => this.url().startsWith('/projects') || this.url().startsWith('/board')
  );

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}