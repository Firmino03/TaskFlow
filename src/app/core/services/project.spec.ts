import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProjectService } from './project';
import { CreateProjectData, Project } from '../models/project.model';
import { environment } from '../../../environments/environment';

/*
  Mesmo padrão do task.spec.ts (veja os comentários lá).
  Aqui o ponto de atenção é o método HTTP de cada operação:
  o ProjectService usa PUT para atualizar (substitui o objeto inteiro),
  enquanto o TaskService usa PATCH (muda só alguns campos).
*/
describe('ProjectService', () => {
  let service: ProjectService;
  let http: HttpTestingController;

  const apiUrl = `${environment.apiUrl}/projects`;

  const project: Project = {
    id: 1,
    name: 'Projeto 1',
    description: 'desc',
    status: 'active',
    createdAt: '2026-01-01T00:00:00.000Z'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ProjectService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista os projetos', () => {
    let result: Project[] = [];
    service.getProjects().subscribe(projects => (result = projects));

    const req = http.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush([project]);

    expect(result).toEqual([project]);
  });

  it('cria um projeto com POST', () => {
    const data: CreateProjectData = {
      name: 'Novo',
      description: 'desc',
      status: 'active',
      createdAt: '2026-01-01T00:00:00.000Z'
    };

    service.createProject(data).subscribe();

    const req = http.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(data);
    req.flush({ ...data, id: 'novo' });
  });

  it('atualiza um projeto com PUT usando o id string na URL', () => {
    service.updateProject(project.id, { name: 'Renomeado' }).subscribe();

    const req = http.expectOne(`${apiUrl}/${project.id}`);
    expect(req.request.method).toBe('PUT');
    req.flush({ ...project, name: 'Renomeado' });
  });

  it('deleta um projeto com DELETE', () => {
    service.deleteProject(project.id).subscribe();

    const req = http.expectOne(`${apiUrl}/${project.id}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});