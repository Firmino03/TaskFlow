import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BreadcrumbComponent } from './breadcrumb';

@Component({ standalone: true, template: '' })
class DummyComponent {}

describe('BreadcrumbComponent', () => {
  let router: Router;
  let breadcrumb: BreadcrumbComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'projects', component: DummyComponent },
          { path: 'board/:id', component: DummyComponent, data: { breadcrumb: 'Board' } }
        ])
      ]
    });
    router = TestBed.inject(Router);
    breadcrumb = TestBed.createComponent(BreadcrumbComponent).componentInstance;
  });

  it('mostra só "Projetos" na lista de projetos', async () => {
    await router.navigateByUrl('/projects');

    const crumbs = await firstValueFrom(breadcrumb.crumbs$);

    expect(crumbs).toEqual([{ label: 'Projetos', url: '/projects' }]);
  });

  it('mostra "Projetos / Board" dentro de um board', async () => {
    await router.navigateByUrl('/board/abc');

    const crumbs = await firstValueFrom(breadcrumb.crumbs$);

    expect(crumbs).toEqual([
      { label: 'Projetos', url: '/projects' },
      { label: 'Board', url: '/board/abc' }
    ]);
  });
});