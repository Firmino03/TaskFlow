import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

export interface Crumb {
  label: string;
  url: string;
}

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [AsyncPipe, RouterLink],
  templateUrl: './breadcrumb.html',
  styleUrl: './breadcrumb.scss'
})
export class BreadcrumbComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Recalcula as migalhas sempre que uma navegação termina.
  // startWith garante um valor logo de cara, antes da primeira navegação.
  crumbs$ = this.router.events.pipe(
    filter((event) => event instanceof NavigationEnd),
    startWith(null),
    map(() => this.buildCrumbs(this.route.root))
  );

  // Começa sempre em "Projetos" e acrescenta cada rota que declara data.breadcrumb.
  // Ex.: /board/123 -> Projetos / Board
  private buildCrumbs(route: ActivatedRoute, url = '', crumbs: Crumb[] = []): Crumb[] {
    if (crumbs.length === 0) {
      crumbs.push({ label: 'Projetos', url: '/projects' });
    }

    const child = route.children[0];
    if (!child) {
      return crumbs;
    }

    const segment = child.snapshot.url.map((s) => s.path).join('/');
    const childUrl = segment ? `${url}/${segment}` : url;
    const label = child.snapshot.data['breadcrumb'];

    if (label) {
      crumbs.push({ label, url: childUrl });
    }

    return this.buildCrumbs(child, childUrl, crumbs);
  }
}