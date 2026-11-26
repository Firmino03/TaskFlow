import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TaskService } from './task';
import { CreateTaskData, Task } from '../models/task.model';
import { environment } from '../../../environments/environment';

/*
  COMO FUNCIONA UM TESTE DE SERVICE COM HTTP
  ------------------------------------------
  O TaskService só faz chamadas HTTP. Em teste, NÃO queremos chamar a API
  de verdade (ela pode estar desligada, e o teste ficaria lento e instável).

  Por isso usamos duas peças do Angular:
  - provideHttpClientTesting(): troca o "carteiro" real do HttpClient por um falso.
  - HttpTestingController: é o controle remoto desse carteiro falso. Com ele a
    gente (1) confere QUAL requisição o service fez e (2) responde com os
    dados que quisermos usando flush().
*/
describe('TaskService', () => {
  let service: TaskService;
  let http: HttpTestingController;

  const apiUrl = `${environment.apiUrl}/tasks`;

  const task: Task = {
    id: 'abc',
    projectId: 'p1',
    title: 'Criar tela',
    description: 'desc',
    status: 'todo',
    priority: 'low',
    createdAt: '2026-01-01T00:00:00.000Z'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(TaskService);
    http = TestBed.inject(HttpTestingController);
  });

  // afterEach roda DEPOIS de cada teste. verify() falha se sobrou alguma
  // requisição que ninguém respondeu: garante que o service não faz
  // chamadas "fantasma" além das que esperamos.
  afterEach(() => http.verify());

  it('busca as tarefas filtrando pelo projeto', () => {
    let result: Task[] = [];
    service.getTasksByProject('p1').subscribe(tasks => (result = tasks));

    // expectOne = "espero exatamente UMA requisição com esta URL"
    const req = http.expectOne(`${apiUrl}?projectId=p1`);
    expect(req.request.method).toBe('GET');

    // flush = a "resposta da API". Só depois dele o subscribe recebe os dados.
    req.flush([task]);
    expect(result).toEqual([task]);
  });

  it('codifica o id do projeto na URL (ids do json-server podem ter "-" e outros símbolos)', () => {
    service.getTasksByProject('a b&c').subscribe();

    // Sem encodeURIComponent, o "&" viraria um segundo parâmetro na URL.
    const req = http.expectOne(`${apiUrl}?projectId=a%20b%26c`);
    req.flush([]);
  });

  it('cria uma tarefa com POST e envia o corpo', () => {
    const data: CreateTaskData = {
      projectId: 'p1',
      title: 'Nova',
      description: 'desc',
      status: 'todo',
      priority: 'medium',
      createdAt: '2026-01-01T00:00:00.000Z'
    };

    service.createTask(data).subscribe();

    const req = http.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(data);
    req.flush({ ...data, id: 'novo' });
  });

  it('atualiza só os campos enviados com PATCH (ex.: mover de coluna)', () => {
    service.updateTask('abc', { status: 'done' }).subscribe();

    const req = http.expectOne(`${apiUrl}/abc`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'done' }); // só o status, não o objeto inteiro
    req.flush({ ...task, status: 'done' });
  });

  it('deleta uma tarefa com DELETE', () => {
    service.deleteTask('abc').subscribe();

    const req = http.expectOne(`${apiUrl}/abc`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});